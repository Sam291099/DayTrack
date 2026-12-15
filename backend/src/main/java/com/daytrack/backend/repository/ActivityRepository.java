package com.daytrack.backend.repository;

import com.daytrack.backend.entity.Activity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ActivityRepository extends JpaRepository<Activity, Long> {

    // Normal activity list: exclude soft-deleted records.
    List<Activity> findAllByUserIdAndDeletedFalseOrderByActivityDateDesc(
            Long userId
    );

    // Find an active activity belonging to a user.
    Optional<Activity> findByIdAndUserIdAndDeletedFalse(
            Long id,
            Long userId
    );

    // Keep this method because category deletion must still respect
    // activities that reference the category, including soft-deleted ones.
    boolean existsByCategoryIdAndUserId(Long categoryId, Long userId);

    // Retain historical activity records for date-based reporting.
    List<Activity> findAllByUserIdAndActivityDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    // Lock only active activities before starting or resuming timers.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
           SELECT a FROM Activity a
           WHERE a.id = :activityId
           AND a.userId = :userId
           AND a.deleted = false
           """)
    Optional<Activity> findByIdAndUserIdForUpdate(
            @Param("activityId") Long activityId,
            @Param("userId") Long userId
    );

    // Retain these existing methods temporarily for any other callers.
    List<Activity> findAllByUserIdOrderByActivityDateDesc(Long userId);

    Optional<Activity> findByIdAndUserId(Long id, Long userId);
}