package com.daytrack.backend.dto;

import java.time.LocalDate;

public record DailyReportResponse(
        LocalDate date,
        long totalActivities,
        long completedActivities,
        long trackedSeconds
) {
}