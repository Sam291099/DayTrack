
package com.daytrack.backend.service;

import com.daytrack.backend.entity.EmailVerificationToken;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.repository.EmailVerificationTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class EmailVerificationService {

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_ATTEMPTS = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;

    private final EmailVerificationTokenRepository tokenRepository;
    private final OtpService otpService;
    private final EmailService emailService;

    public EmailVerificationService(
            EmailVerificationTokenRepository tokenRepository,
            OtpService otpService,
            EmailService emailService) {
        this.tokenRepository = tokenRepository;
        this.otpService = otpService;
        this.emailService = emailService;
    }

    @Transactional
    public void sendOtp(String email) {

        String normalizedEmail = normalizeEmail(email);
        LocalDateTime now = LocalDateTime.now();

        var existing = tokenRepository
                .findTopByEmailOrderByCreatedAtDescIdDesc(normalizedEmail);

        if (existing.isPresent()) {

            EmailVerificationToken previous = existing.get();

            if (previous.getLastSentAt()
                    .plusSeconds(RESEND_COOLDOWN_SECONDS)
                    .isAfter(now)) {

                throw new ConflictException(
                        "Please wait before requesting another OTP"
                );
            }
        }

        // Invalidate all previous unverified OTP records.
        tokenRepository.invalidatePreviousTokens(normalizedEmail);

        String otp = otpService.generateOtp();

        EmailVerificationToken token = new EmailVerificationToken();
        token.setEmail(normalizedEmail);
        token.setOtpHash(otpService.hashOtp(otp));
        token.setExpiresAt(now.plusMinutes(OTP_EXPIRY_MINUTES));
        token.setAttempts(0);
        token.setLastSentAt(now);
        token.setVerified(false);

        tokenRepository.save(token);

        // If email sending fails with a runtime exception,
        // the transaction will roll back.
        emailService.sendOtpEmail(normalizedEmail, otp);
    }

    @Transactional
    public boolean verifyOtp(String email, String otp) {

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()) {
            return false;
        }

        String normalizedEmail = normalizeEmail(email);

        EmailVerificationToken token = tokenRepository
                .findTopByEmailOrderByCreatedAtDescIdDesc(normalizedEmail)
                .orElse(null);

        if (token == null) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now();

        if (Boolean.TRUE.equals(token.getVerified())
                || !token.getExpiresAt().isAfter(now)
                || token.getAttempts() >= MAX_ATTEMPTS) {
            return false;
        }

        if (!otpService.verifyOtp(otp, token.getOtpHash())) {

            token.setAttempts(token.getAttempts() + 1);
            tokenRepository.save(token);

            return false;
        }

        token.setVerified(true);
        tokenRepository.save(token);

        return true;
    }

    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Email address is required"
            );
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }
}
