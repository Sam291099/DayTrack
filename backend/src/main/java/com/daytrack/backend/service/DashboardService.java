
package com.daytrack.backend.service;

import com.daytrack.backend.dto.DashboardSummaryResponse;
import com.daytrack.backend.dto.DailyProductivityResponse;
import com.daytrack.backend.dto.WeeklyDashboardResponse;
import com.daytrack.backend.entity.Activity;
import com.daytrack.backend.entity.Goal;
import com.daytrack.backend.entity.TimeEntry;
import com.daytrack.backend.repository.ActivityRepository;
import com.daytrack.backend.repository.GoalRepository;
import com.daytrack.backend.repository.TimeEntryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ActivityRepository activityRepository;
    private final GoalRepository goalRepository;
    private final TimeEntryRepository timeEntryRepository;

    public DashboardService(
            ActivityRepository activityRepository,
            GoalRepository goalRepository,
            TimeEntryRepository timeEntryRepository) {

        this.activityRepository = activityRepository;
        this.goalRepository = goalRepository;
        this.timeEntryRepository = timeEntryRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(Long userId) {

        LocalDate today = LocalDate.now();

        List<Activity> activities =
                activityRepository.findAllByUserIdAndActivityDateBetween(
                        userId, today, today
                );

        List<Goal> goals =
                goalRepository.findAllByUserIdAndGoalDate(
                        userId, today
                );

        Map<LocalDate, Long> trackedSeconds =
                getTrackedSecondsByDate(userId, today, today);

        long totalTrackedSeconds =
                trackedSeconds.getOrDefault(today, 0L);

        long totalActivities = activities.size();

        long completed = countByStatus(activities, "COMPLETED");
        long pending = countByStatus(activities, "PENDING");
        long inProgress = countByStatus(activities, "IN_PROGRESS");

        long completedGoals = goals.stream()
                .filter(goal ->
                        totalTrackedSeconds >=
                                goal.getTargetMinutes() * 60L)
                .count();

        long completionPercentage = goals.isEmpty()
                ? 0L
                : completedGoals * 100L / goals.size();

        return new DashboardSummaryResponse(
                totalActivities,
                completed,
                pending,
                inProgress,
                totalTrackedSeconds,
                goals.size(),
                completedGoals,
                completionPercentage
        );
    }

    @Transactional(readOnly = true)
    public WeeklyDashboardResponse getWeeklyDashboard(Long userId) {

        LocalDate today = LocalDate.now();

        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        LocalDate weekEnd = weekStart.plusDays(6);

        List<Activity> activities =
                activityRepository.findAllByUserIdAndActivityDateBetween(
                        userId, weekStart, weekEnd
                );

        List<Goal> goals =
                goalRepository.findAllByUserIdAndGoalDateBetween(
                        userId, weekStart, weekEnd
                );

        Map<LocalDate, Long> trackedSeconds =
                getTrackedSecondsByDate(userId, weekStart, weekEnd);

        Map<LocalDate, List<Activity>> activitiesByDate =
                activities.stream().collect(
                        Collectors.groupingBy(Activity::getActivityDate)
                );

        Map<LocalDate, Long> completedByDate =
                activities.stream()
                        .filter(a -> isStatus(a, "COMPLETED"))
                        .collect(Collectors.groupingBy(
                                Activity::getActivityDate,
                                Collectors.counting()
                        ));

        Map<LocalDate, Long> totalByDate =
                activities.stream()
                        .collect(Collectors.groupingBy(
                                Activity::getActivityDate,
                                Collectors.counting()
                        ));

        Map<LocalDate, Long> targetMinutesByDate =
                goals.stream()
                        .collect(Collectors.groupingBy(
                                Goal::getGoalDate,
                                Collectors.summingLong(
                                        Goal::getTargetMinutes
                                )
                        ));

        List<DailyProductivityResponse> dailyData =
                weekStart.datesUntil(weekEnd.plusDays(1))
                        .map(date -> new DailyProductivityResponse(
                                date,
                                totalByDate.getOrDefault(date, 0L),
                                completedByDate.getOrDefault(date, 0L),
                                trackedSeconds.getOrDefault(date, 0L),
                                targetMinutesByDate.getOrDefault(date, 0L)
                        ))
                        .toList();

        return new WeeklyDashboardResponse(
                weekStart,
                weekEnd,
                dailyData
        );
    }

    private long countByStatus(
            List<Activity> activities,
            String status) {

        return activities.stream()
                .filter(activity -> isStatus(activity, status))
                .count();
    }

    private boolean isStatus(Activity activity, String status) {

        return activity.getStatus() != null
                && activity.getStatus().equalsIgnoreCase(status);
    }

    private Map<LocalDate, Long> getTrackedSecondsByDate(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {

        LocalDateTime rangeStart = startDate.atStartOfDay();
        LocalDateTime rangeEnd = endDate.plusDays(1).atStartOfDay();

        List<TimeEntry> entries =
                timeEntryRepository.findOverlappingEntries(
                        userId,
                        rangeStart,
                        rangeEnd
                );

        Map<LocalDate, Long> result = new HashMap<>();

        LocalDateTime now = LocalDateTime.now();

        for (TimeEntry entry : entries) {

            LocalDateTime entryStart = entry.getStartTime();

            LocalDateTime entryEnd = entry.getEndTime() == null
                    ? now
                    : entry.getEndTime();

            if (entryEnd.isBefore(entryStart)) {
                continue;
            }

            LocalDate firstDate = entryStart.toLocalDate().isBefore(startDate)
                    ? startDate
                    : entryStart.toLocalDate();

            LocalDate lastDate = entryEnd.toLocalDate().isAfter(endDate)
                    ? endDate
                    : entryEnd.toLocalDate();

            for (LocalDate date = firstDate;
                 !date.isAfter(lastDate);
                 date = date.plusDays(1)) {

                LocalDateTime dayStart = date.atStartOfDay();
                LocalDateTime dayEnd = date.plusDays(1).atStartOfDay();

                LocalDateTime overlapStart =
                        entryStart.isAfter(dayStart) ? entryStart : dayStart;

                LocalDateTime overlapEnd =
                        entryEnd.isBefore(dayEnd) ? entryEnd : dayEnd;

                long seconds = Math.max(
                        0L,
                        Duration.between(
                                overlapStart,
                                overlapEnd
                        ).getSeconds()
                );

                result.merge(date, seconds, Long::sum);
            }
        }

        return result;
    }
}
