package com.daytrack.backend.controller;

import com.daytrack.backend.dto.NotificationRequest;
import com.daytrack.backend.dto.NotificationResponse;
import com.daytrack.backend.dto.UnreadNotificationResponse;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.NotificationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<NotificationResponse> create(
            Authentication authentication,
            @Valid @RequestBody NotificationRequest request) {

        Long userId = getUserId(authentication);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(notificationService.create(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getAll(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                notificationService.getAll(userId)
        );
    }

    @GetMapping("/unread-count")
    public ResponseEntity<UnreadNotificationResponse> getUnreadCount(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                new UnreadNotificationResponse(
                        notificationService.getUnreadCount(userId)
                )
        );
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            Authentication authentication,
            @PathVariable Long id) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                notificationService.markAsRead(userId, id)
        );
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, String>> markAllAsRead(
            Authentication authentication) {

        Long userId = getUserId(authentication);

        notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(
                Map.of("message", "All notifications marked as read")
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            Authentication authentication,
            @PathVariable Long id) {

        Long userId = getUserId(authentication);

        notificationService.delete(userId, id);

        return ResponseEntity.noContent().build();
    }

    private Long getUserId(Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"))
                .getId();
    }
}