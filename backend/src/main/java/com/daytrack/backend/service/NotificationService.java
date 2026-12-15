package com.daytrack.backend.service;

import com.daytrack.backend.dto.NotificationRequest;
import com.daytrack.backend.dto.NotificationResponse;
import com.daytrack.backend.entity.Notification;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.NotificationRepository;
import com.daytrack.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            JavaMailSender mailSender) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.mailSender = mailSender;
    }

    @Transactional
    public NotificationResponse create(
            Long userId,
            NotificationRequest request) {

        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setTitle(request.title().trim());
        notification.setMessage(request.message().trim());
        notification.setType(
                request.type().trim().toUpperCase(Locale.ROOT)
        );

        Notification saved = notificationRepository.save(notification);

        if (request.sendEmail()) {
            sendEmail(userId, saved);
        }

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getAll(Long userId) {

        return notificationRepository
                .findAllByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(
            Long userId,
            Long notificationId) {

        Notification notification = findNotification(
                userId,
                notificationId
        );

        notification.setRead(true);

        return toResponse(notification);
    }

    @Transactional
    public int markAllAsRead(Long userId) {

        return notificationRepository.markAllAsReadByUserId(userId);
    }

    @Transactional
    public void delete(Long userId, Long notificationId) {

        Notification notification = findNotification(
                userId,
                notificationId
        );

        notificationRepository.delete(notification);
    }

    private Notification findNotification(
            Long userId,
            Long notificationId) {

        return notificationRepository.findByIdAndUserId(
                        notificationId,
                        userId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification not found"
                        ));
    }

    private void sendEmail(
            Long userId,
            Notification notification) {

        String email = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"))
                .getEmail();

        if (mailUsername == null || mailUsername.isBlank()) {
            throw new IllegalStateException(
                    "Email sender is not configured"
            );
        }

        SimpleMailMessage mail = new SimpleMailMessage();

        mail.setFrom(mailUsername);
        mail.setTo(email);
        mail.setSubject(notification.getTitle());
        mail.setText(notification.getMessage());

        mailSender.send(mail);
    }

    private NotificationResponse toResponse(
            Notification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}