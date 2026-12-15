
package com.daytrack.backend.dto;

import java.time.LocalDate;

public record DailyProductivityResponse(
        LocalDate date,
        long totalActivities,
        long completedActivities,
        long trackedSeconds,
        long goalTargetMinutes
) {
}
