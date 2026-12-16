package com.daytrack.backend.service;

import com.daytrack.backend.entity.Category;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.exception.ResourceNotFoundException;
import com.daytrack.backend.repository.ActivityRepository;
import com.daytrack.backend.repository.CategoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ActivityRepository activityRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            ActivityRepository activityRepository) {

        this.categoryRepository = categoryRepository;
        this.activityRepository = activityRepository;
    }

    @Transactional(readOnly = true)
    public List<Category> getCategories(Long userId) {

        return categoryRepository.findAllByUserIdOrderByNameAsc(userId);
    }

    @Transactional
    public Category createCategory(
            Long userId,
            String name,
            String color) {

        String normalizedName = name.trim();

        if (categoryRepository.existsByNameIgnoreCaseAndUserId(
                normalizedName, userId)) {

            throw new ConflictException(
                    "A category with this name already exists"
            );
        }

        Category category = new Category();

        category.setUserId(userId);
        category.setName(normalizedName);
        category.setColor(color);

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(
            Long categoryId,
            Long userId,
            String name,
            String color) {

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found for this user"
                        ));

        String normalizedName = name.trim();

        if (categoryRepository.existsByNameIgnoreCaseAndUserIdAndIdNot(
                normalizedName, userId, categoryId)) {

            throw new ConflictException(
                    "A category with this name already exists"
            );
        }

        category.setName(normalizedName);
        category.setColor(color);

        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long categoryId, Long userId) {

        Category category = categoryRepository
                .findByIdAndUserId(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found for this user"
                        ));

        // Check all activities, including soft-deleted activities.
        boolean isInUse = activityRepository
                .existsByCategoryIdAndUserId(categoryId, userId);

        if (isInUse) {
            throw new ConflictException(
                    "This category is assigned to an activity and cannot be deleted"
            );
        }

        categoryRepository.delete(category);
    }
}