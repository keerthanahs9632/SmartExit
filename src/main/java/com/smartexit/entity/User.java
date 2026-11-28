package com.smartexit.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String role;
    // ADMIN, STUDENT, WARDEN, HOD, HOD_ALTERNATE, SECURITY

    @Column(nullable = false)
    private Boolean enabled = true;

    private String phone;

    // Used for WARDEN
    private String hostelBlock;

    // Used for HOD and HOD Alternate Professor
    private String department;

    // Used for WARDEN, HOD and HOD Alternate Professor
    @Column(nullable = false)
    private Boolean availableToday = false;

    // Date on which the availability was marked
    private LocalDate availabilityDate;

    // ============================================================
    // PASSWORD RESET
    // ============================================================

    private String resetToken;

    private LocalDateTime resetTokenExpiry;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}