
package com.daytrack.backend.controller;

import com.daytrack.backend.entity.TimeEntry;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.TimeEntryService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/activities/{activityId}/time-entries")
public class TimeEntryController {

    private final TimeEntryService timeEntryService;
    private final UserRepository userRepository;

    public TimeEntryController(
            TimeEntryService timeEntryService,
            UserRepository userRepository) {
        this.timeEntryService = timeEntryService;
        this.userRepository = userRepository;
    }

    public record TimeEntryResponse(
            Long id,
            Long activityId,
            LocalDateTime startTime,
            LocalDateTime endTime,
            Long durationSeconds
    ) {}

    // Start timer
    @PostMapping("/start")
    @ResponseStatus(HttpStatus.CREATED)
    public TimeEntryResponse startTimer(
            @PathVariable Long activityId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return toResponse(
                timeEntryService.startTimer(activityId, userId)
        );
    }

    // Pause timer
    @PostMapping("/pause")
    public TimeEntryResponse pauseTimer(
            @PathVariable Long activityId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return toResponse(
                timeEntryService.pauseTimer(activityId, userId)
        );
    }

    // Resume timer
    @PostMapping("/resume")
    @ResponseStatus(HttpStatus.CREATED)
    public TimeEntryResponse resumeTimer(
            @PathVariable Long activityId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return toResponse(
                timeEntryService.resumeTimer(activityId, userId)
        );
    }

    // Stop timer
    @PostMapping("/stop")
    public TimeEntryResponse stopTimer(
            @PathVariable Long activityId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return toResponse(
                timeEntryService.stopTimer(activityId, userId)
        );
    }

    // Get time entries
    @GetMapping
    public List<TimeEntryResponse> getTimeEntries(
            @PathVariable Long activityId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return timeEntryService.getTimeEntries(activityId, userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private Long getAuthenticatedUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user not found"))
                .getId();
    }

    private TimeEntryResponse toResponse(TimeEntry entry) {
        return new TimeEntryResponse(
                entry.getId(),
                entry.getActivity().getId(),
                entry.getStartTime(),
                entry.getEndTime(),
                entry.getDurationSeconds()
        );
    }
}
