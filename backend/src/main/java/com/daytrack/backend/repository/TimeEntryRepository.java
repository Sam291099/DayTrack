package com.daytrack.backend.repository;

import com.daytrack.backend.entity.TimeEntry;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TimeEntryRepository
        extends JpaRepository<TimeEntry, Long> {

    List<TimeEntry> findAllByActivityIdAndActivityUserIdOrderByStartTimeDesc(
            Long activityId,
            Long userId
    );

    Optional<TimeEntry> findByIdAndActivityUserId(
            Long id,
            Long userId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<TimeEntry>
    findFirstByActivityIdAndActivityUserIdAndEndTimeIsNullOrderByStartTimeDesc(
            Long activityId,
            Long userId
    );

    boolean existsByActivityIdAndActivityUserIdAndEndTimeIsNull(
            Long activityId,
            Long userId
    );

    List<TimeEntry>
    findAllByActivityUserIdAndStartTimeGreaterThanEqualAndStartTimeLessThan(
            Long userId,
            LocalDateTime startTime,
            LocalDateTime endTime
    );

    @Query("""
    SELECT t
    FROM TimeEntry t
    WHERE t.activity.userId = :userId
      AND t.startTime < :rangeEnd
      AND (t.endTime IS NULL OR t.endTime > :rangeStart)
    ORDER BY t.startTime ASC
    """)
List<TimeEntry> findOverlappingEntries(
        @Param("userId") Long userId,
        @Param("rangeStart") LocalDateTime rangeStart,
        @Param("rangeEnd") LocalDateTime rangeEnd
);
}