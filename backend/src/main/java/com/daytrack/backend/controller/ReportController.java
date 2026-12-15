package com.daytrack.backend.controller;

import com.daytrack.backend.dto.ReportResponse;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.ReportService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    public ReportController(
            ReportService reportService,
            UserRepository userRepository) {

        this.reportService = reportService;
        this.userRepository = userRepository;
    }

    @GetMapping("/overview")
    public ResponseEntity<ReportResponse> getReport(

            Authentication authentication,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        String email = authentication.getName();

        Long userId = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"))
                .getId();

        ReportResponse response = reportService.generateReport(
                userId,
                startDate,
                endDate
        );

        return ResponseEntity.ok(response);
    }
}