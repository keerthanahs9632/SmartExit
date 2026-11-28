package com.smartexit.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "gate_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GateRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "leave_request_id", nullable = false)
    private LeaveRequest leaveRequest;

    private LocalDateTime exitTime;

    private Long exitSecurityId;

    private LocalDateTime returnTime;

    private Long returnSecurityId;

    @Column(nullable = false)
    private String status; // EXITED, RETURNED

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
