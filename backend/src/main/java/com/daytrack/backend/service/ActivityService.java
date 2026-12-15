package com.daytrack.backend.service;

import com.daytrack.backend.entity.Activity;
import com.daytrack.backend.entity.Category;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.ActivityRepository;
import com.daytrack.backend.repository.CategoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final CategoryRepository categoryRepository;

    public ActivityService(
            ActivityRepository activityRepository,
            CategoryRepository categoryRepository) {

        this.activityRepository = activityRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivities(Long userId) {

        return activityRepository
                .findAllByUserIdAndDeletedFalseOrderByActivityDateDesc(userId);
    }

    @Transactional
    public Activity createActivity(
            Long userId,
            Long categoryId,
            String title,
            String description,
            LocalDate activityDate,
            String priority,
            String status) {

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found for this user"
                        ));

        Activity activity = new Activity();

        activity.setUserId(userId);
        activity.setCategory(category);
        activity.setTitle(title);
        activity.setDescription(description);
        activity.setActivityDate(activityDate);
        activity.setPriority(priority);
        activity.setStatus(status);

        return activityRepository.save(activity);
    }

    @Transactional
    public Activity updateActivity(
            Long activityId,
            Long userId,
            Long categoryId,
            String title,
            String description,
            LocalDate activityDate,
            String priority,
            String status) {

        Activity activity = activityRepository
                .findByIdAndUserIdAndDeletedFalse(activityId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Activity not found for this user"
                        ));

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found for this user"
                        ));

        activity.setCategory(category);
        activity.setTitle(title);
        activity.setDescription(description);
        activity.setActivityDate(activityDate);
        activity.setPriority(priority);
        activity.setStatus(status);

        return activityRepository.save(activity);
    }

    @Transactional
    public void deleteActivity(Long activityId, Long userId) {

        Activity activity = activityRepository
                .findByIdAndUserIdAndDeletedFalse(activityId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Activity not found for this user"
                        ));

        // Soft delete: retain the activity and its time-entry history.
        activity.setDeleted(true);
        activityRepository.save(activity);
    }
}