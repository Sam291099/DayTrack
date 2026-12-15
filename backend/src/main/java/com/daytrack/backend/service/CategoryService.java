package com.daytrack.backend.service;

import com.daytrack.backend.entity.Category;
import com.daytrack.backend.exception.ConflictException;
import com.daytrack.backend.repository.CategoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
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
}