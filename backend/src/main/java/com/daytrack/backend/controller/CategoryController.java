package com.daytrack.backend.controller;

import com.daytrack.backend.entity.Category;
import com.daytrack.backend.repository.UserRepository;
import com.daytrack.backend.service.CategoryService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final UserRepository userRepository;

    public CategoryController(
            CategoryService categoryService,
            UserRepository userRepository) {

        this.categoryService = categoryService;
        this.userRepository = userRepository;
    }

    public record CategoryRequest(
            @NotBlank
            @Size(max = 100)
            String name,

            @Pattern(
                    regexp = "^#[0-9a-fA-F]{6}$",
                    message = "Color must be a valid hex color, e.g. #3498DB"
            )
            String color
    ) {}

    public record CategoryResponse(
            Long id,
            String name,
            String color
    ) {}

    @GetMapping
    public List<CategoryResponse> getCategories(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        return categoryService.getCategories(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse createCategory(
            @Valid @RequestBody CategoryRequest request,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Category category = categoryService.createCategory(
                userId,
                request.name().trim(),
                request.color()
        );

        return toResponse(category);
    }

    @PutMapping("/{id}")
    public CategoryResponse updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        Category category = categoryService.updateCategory(
                id,
                userId,
                request.name().trim(),
                request.color()
        );

        return toResponse(category);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        categoryService.deleteCategory(id, userId);
    }

    private Long getAuthenticatedUserId(Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Authenticated user not found"
                        ))
                .getId();
    }

    private CategoryResponse toResponse(Category category) {

        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getColor()
        );
    }
}