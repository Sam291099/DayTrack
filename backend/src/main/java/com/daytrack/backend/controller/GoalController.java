
package com.daytrack.backend.controller;

import com.daytrack.backend.dto.GoalRequest;
import com.daytrack.backend.dto.GoalResponse;
import com.daytrack.backend.dto.ApiResponse;
import com.daytrack.backend.entity.Goal;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.GoalService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/goals")
public class GoalController {

    private final GoalService goalService;
    private final UserRepository userRepository;

    public GoalController(
            GoalService goalService,
            UserRepository userRepository) {
        this.goalService = goalService;
        this.userRepository = userRepository;
    }

    // Create goal
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GoalResponse createGoal(
            @Valid @RequestBody GoalRequest request,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Goal goal = goalService.createGoal(
                userId,
                request.title().trim(),
                request.targetMinutes(),
                request.goalDate()
        );

        return toResponse(goal);
    }

    // Get all goals
    @GetMapping
    public List<GoalResponse> getGoals(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return goalService.getGoals(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get goals by date
    @GetMapping("/date/{date}")
    public List<GoalResponse> getGoalsByDate(
            @PathVariable LocalDate date,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return goalService.getGoalsByDate(userId, date)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Update goal
    @PutMapping("/{id}")
    public GoalResponse updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody GoalRequest request,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Goal goal = goalService.updateGoal(
                id,
                userId,
                request.title().trim(),
                request.targetMinutes(),
                request.goalDate()
        );

        return toResponse(goal);
    }

    // Delete goal
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGoal(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        goalService.deleteGoal(id, userId);
    }

    // Resolve authenticated user
    private Long getAuthenticatedUserId(
            Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user not found"))
                .getId();
    }

    // Convert entity to DTO
    private GoalResponse toResponse(Goal goal) {

        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getTargetMinutes(),
                goal.getGoalDate(),
                goal.getCreatedAt()
        );
    }
}
