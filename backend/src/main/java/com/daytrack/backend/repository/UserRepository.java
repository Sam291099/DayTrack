package com.daytrack.backend.repository;

import com.daytrack.backend.entity.User;
import com.daytrack.backend.entity.User.AccountStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByEmailAndAccountStatus(
            String email,
            AccountStatus accountStatus
    );

    boolean existsByEmail(String email);
}