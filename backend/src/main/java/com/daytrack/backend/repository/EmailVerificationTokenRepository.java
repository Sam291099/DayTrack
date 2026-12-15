
package com.daytrack.backend.repository;

import com.daytrack.backend.entity.EmailVerificationToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EmailVerificationTokenRepository
        extends JpaRepository<EmailVerificationToken, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<EmailVerificationToken> findTopByEmailOrderByCreatedAtDescIdDesc(
            String email
    );

    @Modifying
    @Query("""
        UPDATE EmailVerificationToken t
        SET t.verified = true
        WHERE t.email = :email
          AND t.verified = false
        """)
    int invalidatePreviousTokens(@Param("email") String email);

    void deleteByEmail(String email);
}
