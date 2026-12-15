package com.daytrack.backend.repository;

import com.daytrack.backend.entity.Notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findAllByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Notification> findByIdAndUserId(Long id, Long userId);

    long countByUserIdAndReadFalse(Long userId);

    @Modifying
    @Query("""
        UPDATE Notification n
        SET n.read = true
        WHERE n.userId = :userId
          AND n.read = false
        """)
    int markAllAsReadByUserId(@Param("userId") Long userId);
}