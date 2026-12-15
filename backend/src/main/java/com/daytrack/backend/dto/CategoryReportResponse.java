package com.daytrack.backend.dto;

public record CategoryReportResponse(
        String categoryName,
        long totalActivities,
        long completedActivities
) {
}