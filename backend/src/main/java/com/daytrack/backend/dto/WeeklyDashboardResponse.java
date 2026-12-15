
package com.daytrack.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record WeeklyDashboardResponse(
        LocalDate weekStart,
        LocalDate weekEnd,
        List<DailyProductivityResponse> dailyProductivity
) {
}
