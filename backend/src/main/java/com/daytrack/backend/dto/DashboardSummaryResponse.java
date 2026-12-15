
package com.daytrack.backend.dto;

public record DashboardSummaryResponse(
        long totalActivities,
        long completedActivities,
        long pendingActivities,
        long inProgressActivities,
        long totalTrackedSeconds,
        long totalGoals,
        long completedGoals,
        long goalCompletionPercentage
) {
}
