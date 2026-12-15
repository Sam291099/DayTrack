
package com.daytrack.backend.service;

import com.daytrack.backend.dto.CategoryReportResponse;
import com.daytrack.backend.dto.DailyReportResponse;
import com.daytrack.backend.dto.ReportResponse;
import com.daytrack.backend.entity.Activity;
import com.daytrack.backend.entity.TimeEntry;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.ActivityRepository;
import com.daytrack.backend.repository.TimeEntryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final ActivityRepository activityRepository;
    private final TimeEntryRepository timeEntryRepository;

    public ReportService(
            ActivityRepository activityRepository,
            TimeEntryRepository timeEntryRepository) {

        this.activityRepository = activityRepository;
        this.timeEntryRepository = timeEntryRepository;
    }

    @Transactional(readOnly = true)
    public ReportResponse generateReport(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required"
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date cannot be after end date"
            );
        }

        long requestedDays =
                ChronoUnit.DAYS.between(startDate, endDate) + 1;

        if (requestedDays > 366) {
            throw new IllegalArgumentException(
                    "Report date range cannot exceed 366 days"
            );
        }

        List<Activity> activities =
                activityRepository.findAllByUserIdAndActivityDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        List<TimeEntry> timeEntries =
                timeEntryRepository.findOverlappingEntries(
                        userId,
                        startDate.atStartOfDay(),
                        endDate.plusDays(1).atStartOfDay()
                );

        long totalActivities = activities.size();

        long completedActivities =
                countByStatus(activities, "COMPLETED");

        long pendingActivities =
                countByStatus(activities, "PENDING");

        long inProgressActivities =
                countByStatus(activities, "IN_PROGRESS");

        List<DailyReportResponse> dailyReports =
                generateDailyReports(
                        startDate,
                        endDate,
                        activities,
                        timeEntries
                );

        long totalTrackedSeconds = dailyReports.stream()
                .mapToLong(DailyReportResponse::trackedSeconds)
                .sum();

        long completionPercentage = totalActivities == 0
                ? 0L
                : completedActivities * 100L / totalActivities;

        List<CategoryReportResponse> categoryReports =
                generateCategoryReports(activities);

        return new ReportResponse(
                startDate,
                endDate,
                totalActivities,
                completedActivities,
                pendingActivities,
                inProgressActivities,
                totalTrackedSeconds,
                completionPercentage,
                dailyReports,
                categoryReports
        );
    }

    private long countByStatus(
            List<Activity> activities,
            String status) {

        return activities.stream()
                .filter(activity ->
                        activity.getStatus() != null
                                && activity.getStatus().equalsIgnoreCase(status))
                .count();
    }

    private List<DailyReportResponse> generateDailyReports(
            LocalDate startDate,
            LocalDate endDate,
            List<Activity> activities,
            List<TimeEntry> timeEntries) {

        Map<LocalDate, List<Activity>> activitiesByDate =
                activities.stream()
                        .collect(Collectors.groupingBy(
                                Activity::getActivityDate
                        ));

        Map<LocalDate, Long> trackedSecondsByDate =
                calculateTrackedSecondsByDate(
                        startDate,
                        endDate,
                        timeEntries
                );

        List<DailyReportResponse> reports = new ArrayList<>();

        for (LocalDate date = startDate;
             !date.isAfter(endDate);
             date = date.plusDays(1)) {

            List<Activity> dailyActivities =
                    activitiesByDate.getOrDefault(date, List.of());

            long total = dailyActivities.size();

            long completed = countByStatus(
                    dailyActivities,
                    "COMPLETED"
            );

            long trackedSeconds =
                    trackedSecondsByDate.getOrDefault(date, 0L);

            reports.add(new DailyReportResponse(
                    date,
                    total,
                    completed,
                    trackedSeconds
            ));
        }

        return reports;
    }

    private Map<LocalDate, Long> calculateTrackedSecondsByDate(
            LocalDate startDate,
            LocalDate endDate,
            List<TimeEntry> timeEntries) {

        Map<LocalDate, Long> trackedSecondsByDate = new HashMap<>();

        LocalDateTime now = LocalDateTime.now();

        for (TimeEntry entry : timeEntries) {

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

                trackedSecondsByDate.merge(
                        date,
                        seconds,
                        Long::sum
                );
            }
        }

        return trackedSecondsByDate;
    }

    private List<CategoryReportResponse> generateCategoryReports(
            List<Activity> activities) {

        Map<String, List<Activity>> groupedActivities =
                activities.stream()
                        .collect(Collectors.groupingBy(
                                activity -> activity.getCategory() == null
                                        ? "Uncategorized"
                                        : activity.getCategory().getName(),
                                TreeMap::new,
                                Collectors.toList()
                        ));

        return groupedActivities.entrySet()
                .stream()
                .map(entry -> {

                    List<Activity> categoryActivities = entry.getValue();

                    long total = categoryActivities.size();

                    long completed = countByStatus(
                            categoryActivities,
                            "COMPLETED"
                    );

                    return new CategoryReportResponse(
                            entry.getKey(),
                            total,
                            completed
                    );
                })
                .sorted(Comparator.comparing(
                        CategoryReportResponse::totalActivities
                ).reversed())
                .toList();
    }
}
