
package com.daytrack.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record GoalRequest(

        @NotBlank
        @Size(max = 255)
        String title,

        @NotNull
        @Positive
        Integer targetMinutes,

        @NotNull
        LocalDate goalDate

) {}
