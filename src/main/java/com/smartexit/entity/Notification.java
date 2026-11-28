package com.smartexit.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false)
    private String type; // INFO, SUCCESS, WARNING, ERROR

    @Column(nullable = false)
    private Boolean isRead = false;

    // Parent notification details
    private String parentPhone;
    private String parentName;
    private Boolean sentToParent = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
