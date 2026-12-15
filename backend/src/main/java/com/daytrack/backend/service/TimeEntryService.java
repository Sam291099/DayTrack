package com.daytrack.backend.service;

import com.daytrack.backend.entity.Activity;
import com.daytrack.backend.entity.TimeEntry;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.ActivityRepository;
import com.daytrack.backend.repository.TimeEntryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TimeEntryService {

    private final TimeEntryRepository timeEntryRepository;
    private final ActivityRepository activityRepository;

    public TimeEntryService(
            TimeEntryRepository timeEntryRepository,
            ActivityRepository activityRepository) {

        this.timeEntryRepository = timeEntryRepository;
        this.activityRepository = activityRepository;
    }

    @Transactional
    public TimeEntry startTimer(Long activityId, Long userId) {

        Activity activity = getActivityForUpdate(activityId, userId);

        ensureNoRunningTimer(activityId, userId);

        return createTimerEntry(activity);
    }

    @Transactional
    public TimeEntry stopTimer(Long activityId, Long userId) {

        TimeEntry entry = getRunningTimer(activityId, userId);

        LocalDateTime endTime = LocalDateTime.now();

        long duration = Math.max(
                0L,
                Duration.between(entry.getStartTime(), endTime).getSeconds()
        );

        entry.setEndTime(endTime);
        entry.setDurationSeconds(duration);

        return timeEntryRepository.save(entry);
    }

    @Transactional
    public TimeEntry pauseTimer(Long activityId, Long userId) {

        return stopTimer(activityId, userId);
    }

    @Transactional
    public TimeEntry resumeTimer(Long activityId, Long userId) {

        Activity activity = getActivityForUpdate(activityId, userId);

        ensureNoRunningTimer(activityId, userId);

        return createTimerEntry(activity);
    }

    @Transactional(readOnly = true)
    public List<TimeEntry> getTimeEntries(
            Long activityId,
            Long userId) {

        getActivity(activityId, userId);

        return timeEntryRepository
                .findAllByActivityIdAndActivityUserIdOrderByStartTimeDesc(
                        activityId,
                        userId
                );
    }

    private TimeEntry createTimerEntry(Activity activity) {

        TimeEntry entry = new TimeEntry();

        entry.setActivity(activity);
        entry.setStartTime(LocalDateTime.now());
        entry.setDurationSeconds(0L);

        return timeEntryRepository.save(entry);
    }

    private void ensureNoRunningTimer(
            Long activityId,
            Long userId) {

        boolean running = timeEntryRepository
                .existsByActivityIdAndActivityUserIdAndEndTimeIsNull(
                        activityId,
                        userId
                );

        if (running) {
            throw new ConflictException(
                    "A timer is already running for this activity"
            );
        }
    }

   private Activity getActivity(Long activityId, Long userId) {

    return activityRepository
            .findByIdAndUserIdAndDeletedFalse(activityId, userId)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Activity not found for this user"
                    ));
}

private Activity getActivityForUpdate(
        Long activityId,
        Long userId) {

    return activityRepository
            .findByIdAndUserIdForUpdate(activityId, userId)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Activity not found for this user"
                    ));
}

    private TimeEntry getRunningTimer(
            Long activityId,
            Long userId) {

        return timeEntryRepository
                .findFirstByActivityIdAndActivityUserIdAndEndTimeIsNullOrderByStartTimeDesc(
                        activityId,
                        userId
                )
                .orElseThrow(() ->
                        new ConflictException(
                                "No running timer found for this activity"
                        ));
    }
}