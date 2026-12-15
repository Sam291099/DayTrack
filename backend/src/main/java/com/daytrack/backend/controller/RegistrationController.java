
package com.daytrack.backend.controller;

import com.daytrack.backend.dto.ApiResponse;
import com.daytrack.backend.dto.OtpVerificationRequest;
import com.daytrack.backend.dto.RegistrationRequest;
import com.daytrack.backend.service.RegistrationService;

import com.daytrack.backend.dto.EmailRequest;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(
            RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(
            @Valid @RequestBody RegistrationRequest request) {

        registrationService.register(request);

        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(new ApiResponse(
                        "Registration initiated. Please check your email for the OTP."
                ));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse> verifyOtp(
            @Valid @RequestBody OtpVerificationRequest request) {

        boolean verified = registrationService.verifyRegistration(
                request.email(),
                request.otp()
        );

        if (!verified) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Invalid or expired OTP"));
        }

        return ResponseEntity.ok(
                new ApiResponse("Email verified. Registration successful.")
        );
    }


    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse> resendOtp(
            @Valid @RequestBody EmailRequest request) {
            
        registrationService.resendOtp(request.email());
    
        return ResponseEntity.accepted()
                .body(new ApiResponse(
                        "A new OTP has been sent to your email."
                ));
    }

}
