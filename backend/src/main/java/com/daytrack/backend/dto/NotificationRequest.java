package com.daytrack.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NotificationRequest(

        @NotBlank
        @Size(max = 255)
        String title,

        @NotBlank
        String message,

        @NotBlank
        @Size(max = 50)
        String type,

        boolean sendEmail
) {
}