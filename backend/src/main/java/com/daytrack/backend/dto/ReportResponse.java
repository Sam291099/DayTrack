package com.daytrack.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record ReportResponse(
        LocalDate startDate,
        LocalDate endDate,
        long totalActivities,
        long completedActivities,
        long pendingActivities,
        long inProgressActivities,
        long totalTrackedSeconds,
        long completionPercentage,
        List<DailyReportResponse> dailyReports,
        List<CategoryReportResponse> categoryReports
) {
}