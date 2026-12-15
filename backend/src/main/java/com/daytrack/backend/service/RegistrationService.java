
package com.daytrack.backend.service;

import com.daytrack.backend.dto.RegistrationRequest;
import com.daytrack.backend.entity.PendingRegistration;
import com.daytrack.backend.entity.User;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.PendingRegistrationRepository;
import com.daytrack.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;

@Service
public class RegistrationService {

    private static final int REGISTRATION_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PendingRegistrationRepository pendingRepository;
    private final EmailVerificationService verificationService;
    private final PasswordEncoder passwordEncoder;

    public RegistrationService(
            UserRepository userRepository,
            PendingRegistrationRepository pendingRepository,
            EmailVerificationService verificationService,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.pendingRepository = pendingRepository;
        this.verificationService = verificationService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void register(RegistrationRequest request) {

        String email = normalizeEmail(request.email());

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException(
                    "Email is already registered"
            );
        }

        PendingRegistration pending = pendingRepository
                .findByEmail(email)
                .orElseGet(PendingRegistration::new);

        pending.setName(request.name().trim());
        pending.setEmail(email);
        pending.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        pending.setExpiresAt(
                LocalDateTime.now().plusMinutes(
                        REGISTRATION_EXPIRY_MINUTES
                )
        );

        pendingRepository.save(pending);

        verificationService.sendOtp(email);
    }

    @Transactional
    public boolean verifyRegistration(String email, String otp) {

        String normalizedEmail = normalizeEmail(email);

        PendingRegistration pending = pendingRepository
                .findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No pending registration found"
                        )
                );

        if (!pending.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ConflictException(
                    "Registration has expired. Please register again"
            );
        }

        boolean verified = verificationService.verifyOtp(
                normalizedEmail,
                otp
        );

        if (!verified) {
            return false;
        }

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException(
                    "Email is already registered"
            );
        }

        User user = new User();
        user.setName(pending.getName());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(pending.getPasswordHash());

        userRepository.save(user);

        pendingRepository.delete(pending);

        return true;
    }

    @Transactional
    public void resendOtp(String email) {

        String normalizedEmail = normalizeEmail(email);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException(
                    "Email is already registered"
            );
        }

        PendingRegistration pending = pendingRepository
                .findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No pending registration found"
                        )
                );

        if (!pending.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ConflictException(
                    "Registration has expired. Please register again"
            );
        }

        verificationService.sendOtp(normalizedEmail);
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
