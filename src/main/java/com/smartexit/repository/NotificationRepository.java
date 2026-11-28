package com.smartexit.repository;

import com.smartexit.entity.Notification;
import com.smartexit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserOrderByCreatedAtDesc(User user);

    List<Notification> findByUserAndIsReadOrderByCreatedAtDesc(
            User user,
            Boolean isRead
    );

    long countByUserAndIsRead(
            User user,
            Boolean isRead
    );

    // =========================================================
    // DELETE NOTIFICATIONS OF A USER
    // =========================================================

    void deleteByUser(User user);
}