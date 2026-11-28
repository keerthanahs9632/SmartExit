package com.smartexit.service;

import com.smartexit.entity.Notification;
import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public Notification createNotification(User user, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        return notificationRepository.save(notification);
    }

    public void notifyStudent(Student student, String title, String message, String type) {
        createNotification(student.getUser(), title, message, type);
    }

    public void notifyParent(Student student, String title, String message) {
        // Create notification record for parent
        Notification notification = new Notification();
        notification.setUser(student.getUser()); // Link to student's user for tracking
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType("INFO");
        notification.setParentName(student.getParentName());
        notification.setParentPhone(student.getParentPhone());
        notification.setSentToParent(true);
        notification.setIsRead(false);
        
        notificationRepository.save(notification);
        
        // Note: Actual SMS/Email sending would be implemented here with external service
        System.out.println("PARENT NOTIFICATION: " + title);
        System.out.println("To: " + student.getParentName() + " (" + student.getParentPhone() + ")");
        System.out.println("Message: " + message);
    }

    public List<Notification> getUserNotifications(User user) {
        return notificationRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public List<Notification> getUnreadNotifications(User user) {
        return notificationRepository.findByUserAndIsReadOrderByCreatedAtDesc(user, false);
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByUserAndIsRead(user, false);
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    public void markAllAsRead(User user) {
        List<Notification> notifications = getUnreadNotifications(user);
        for (Notification notification : notifications) {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        }
    }
}
