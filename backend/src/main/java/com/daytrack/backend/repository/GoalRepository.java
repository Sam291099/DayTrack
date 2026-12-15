
package com.daytrack.backend.repository;

import com.daytrack.backend.entity.Goal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {

    List<Goal> findAllByUserIdOrderByGoalDateDesc(Long userId);

    List<Goal> findAllByUserIdAndGoalDate(
            Long userId,
            LocalDate goalDate
    );

    Optional<Goal> findByIdAndUserId(Long id, Long userId);

    boolean existsByTitleAndGoalDateAndUserId(
            String title,
            LocalDate goalDate,
            Long userId
    );

    List<Goal> findAllByUserIdAndGoalDateBetween(
        Long userId,
        LocalDate startDate,
        LocalDate endDate
    );
}
