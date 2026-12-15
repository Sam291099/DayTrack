
package com.daytrack.backend.service;

import com.daytrack.backend.entity.Goal;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.GoalRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
public class GoalService {

    private final GoalRepository goalRepository;

    public GoalService(GoalRepository goalRepository) {
        this.goalRepository = goalRepository;
    }

    @Transactional
    public Goal createGoal(
            Long userId,
            String title,
            Integer targetMinutes,
            LocalDate goalDate) {

        if (goalRepository.existsByTitleAndGoalDateAndUserId(
                title, goalDate, userId)) {

            throw new ConflictException(
                    "A goal with this title already exists for this date"
            );
        }

        Goal goal = new Goal();

        goal.setUserId(userId);
        goal.setTitle(title);
        goal.setTargetMinutes(targetMinutes);
        goal.setGoalDate(goalDate);

        return goalRepository.save(goal);
    }

    @Transactional(readOnly = true)
    public List<Goal> getGoals(Long userId) {

        return goalRepository
                .findAllByUserIdOrderByGoalDateDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Goal> getGoalsByDate(
            Long userId,
            LocalDate goalDate) {

        return goalRepository
                .findAllByUserIdAndGoalDate(userId, goalDate);
    }

    @Transactional
    public Goal updateGoal(
            Long goalId,
            Long userId,
            String title,
            Integer targetMinutes,
            LocalDate goalDate) {

        Goal goal = goalRepository
                .findByIdAndUserId(goalId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Goal not found for this user"
                        ));

        boolean duplicate = goalRepository
                .existsByTitleAndGoalDateAndUserId(
                        title,
                        goalDate,
                        userId
                );

        boolean sameGoal =
                Objects.equals(goal.getTitle(), title)
                && Objects.equals(goal.getGoalDate(), goalDate);

        if (duplicate && !sameGoal) {
            throw new ConflictException(
                    "A goal with this title already exists for this date"
            );
        }

        goal.setTitle(title);
        goal.setTargetMinutes(targetMinutes);
        goal.setGoalDate(goalDate);

        return goalRepository.save(goal);
    }

    @Transactional
    public void deleteGoal(Long goalId, Long userId) {

        Goal goal = goalRepository
                .findByIdAndUserId(goalId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Goal not found for this user"
                        ));

        goalRepository.delete(goal);
    }
}
