
package com.daytrack.backend.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class OtpService {

    private final SecureRandom secureRandom = new SecureRandom();

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public String generateOtp() {
        int number = secureRandom.nextInt(1_000_000);
        return String.format("%06d", number);
    }

    public String hashOtp(String otp) {
        return passwordEncoder.encode(otp);
    }

    public boolean verifyOtp(String otp, String hashedOtp) {
        return passwordEncoder.matches(otp, hashedOtp);
    }
}
