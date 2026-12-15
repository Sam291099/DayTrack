
package com.daytrack.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record GoalResponse(
        Long id,
        String title,
        Integer targetMinutes,
        LocalDate goalDate,
        LocalDateTime createdAt
) {}
