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
@Table(name = "leave_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false)
    private String leaveType; // NORMAL, EMERGENCY

    @Column(nullable = false)
    private LocalDate exitDate;

    @Column(nullable = false)
    private LocalDate returnDate;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String reason;

    private String destination;

    @Column(nullable = false)
    private String status;

    // =========================
    // WARDEN APPROVAL
    // =========================

    private Long wardenId;

    private LocalDateTime wardenApprovalDate;

    private String wardenRemarks;

    // True when another available warden approved
    // because the student's block warden was unavailable.
    @Column(nullable = false)
    private boolean wardenFallback = false;

    // =========================
    // HOD APPROVAL
    // =========================

    private Long hodId;

    private LocalDateTime hodApprovalDate;

    private String hodRemarks;

    // True when the authorized HOD alternate
    // professor approved instead of the normal HOD.
    @Column(nullable = false)
    private boolean hodAlternate = false;

    // =========================
    // QR CODE
    // =========================

    @Column(columnDefinition = "TEXT")
    private String qrCode;

    @Column(length = 20)
    private String qrToken;

    // =========================
    // TIMESTAMPS
    // =========================

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}