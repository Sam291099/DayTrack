
package com.daytrack.backend.controller;

import com.daytrack.backend.dto.DashboardSummaryResponse;
import com.daytrack.backend.dto.WeeklyDashboardResponse;

import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.DashboardService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    public DashboardController(
            DashboardService dashboardService,
            UserRepository userRepository) {

        this.dashboardService = dashboardService;
        this.userRepository = userRepository;
    }

    // Today's dashboard summary
    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return dashboardService.getSummary(userId);
    }

    // Weekly productivity dashboard
    @GetMapping("/weekly")
    public WeeklyDashboardResponse getWeeklyDashboard(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return dashboardService.getWeeklyDashboard(userId);
    }

    private Long getAuthenticatedUserId(
            Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user not found"))
                .getId();
    }
}
