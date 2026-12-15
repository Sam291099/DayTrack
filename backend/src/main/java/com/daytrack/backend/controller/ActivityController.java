
package com.daytrack.backend.controller;

import com.daytrack.backend.entity.Activity;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.ActivityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/activities")
public class ActivityController {

    private final ActivityService activityService;
    private final UserRepository userRepository;

    public ActivityController(
            ActivityService activityService,
            UserRepository userRepository) {
        this.activityService = activityService;
        this.userRepository = userRepository;
    }

    public record ActivityRequest(
            @NotNull Long categoryId,

            @NotBlank
            @Size(max = 255)
            String title,

            String description,

            @NotNull
            LocalDate activityDate,

            @NotBlank
            @Pattern(regexp = "LOW|MEDIUM|HIGH")
            String priority,

            @NotBlank
            @Pattern(regexp = "PENDING|IN_PROGRESS|COMPLETED")
            String status
    ) {}

    public record ActivityResponse(
            Long id,
            Long categoryId,
            String title,
            String description,
            LocalDate activityDate,
            String priority,
            String status
    ) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ActivityResponse createActivity(
            @Valid @RequestBody ActivityRequest request,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Activity activity = activityService.createActivity(
                userId,
                request.categoryId(),
                request.title().trim(),
                request.description(),
                request.activityDate(),
                request.priority(),
                request.status()
        );

        return toResponse(activity);
    }

    @GetMapping
    public List<ActivityResponse> getActivities(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return activityService.getActivities(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private Long getAuthenticatedUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException("Authenticated user not found"))
                .getId();
    }

    private ActivityResponse toResponse(Activity activity) {
        return new ActivityResponse(
                activity.getId(),
                activity.getCategory().getId(),
                activity.getTitle(),
                activity.getDescription(),
                activity.getActivityDate(),
                activity.getPriority(),
                activity.getStatus()
        );
    }


        @PutMapping("/{id}")
        public ActivityResponse updateActivity(
                @PathVariable Long id,
                @Valid @RequestBody ActivityRequest request,
                Authentication authentication) {

            Long userId = getAuthenticatedUserId(authentication);

            Activity activity = activityService.updateActivity(
                    id,
                    userId,
                    request.categoryId(),
                    request.title().trim(),
                    request.description(),
                    request.activityDate(),
                    request.priority(),
                    request.status()
            );

            return toResponse(activity);
        }


        @DeleteMapping("/{id}")
        @ResponseStatus(HttpStatus.NO_CONTENT)
        public void deleteActivity(
                @PathVariable Long id,
                Authentication authentication) {
                
            Long userId = getAuthenticatedUserId(authentication);
        
            activityService.deleteActivity(id, userId);
        }


}
