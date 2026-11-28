package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.Notification;
import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    @Autowired
    private AuthService authService;

    @Autowired
    private StudentService studentService;

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private NotificationService notificationService;


    @GetMapping("/profile")
    public ResponseEntity<ApiResponse> getProfile() {
        try {
            User currentUser = authService.getCurrentUser();

            if (currentUser == null) {
                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "User not authenticated"
                        )
                );
            }

            Student student =
                    studentService.getStudentByUser(currentUser);

            if (student == null) {
                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Student profile not found"
                        )
                );
            }

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Profile retrieved",
                            student
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to get profile: "
                                    + e.getMessage()
                    )
            );
        }
    }


    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>>
    getDashboardStats() {

        try {

            User currentUser =
                    authService.getCurrentUser();

            Student student =
                    studentService.getStudentByUser(
                            currentUser
                    );

            List<LeaveRequest> leaves =
                    leaveService.getLeavesByStudent(
                            student
                    );

            long pending =
                    leaves.stream()
                            .filter(l ->
                                    l.getStatus().equals(
                                            "PENDING_WARDEN"
                                    )
                                    ||
                                    l.getStatus().equals(
                                            "PENDING_HOD"
                                    )
                            )
                            .count();

            long approved =
                    leaves.stream()
                            .filter(l ->
                                    l.getStatus().equals(
                                            "HOD_APPROVED"
                                    )
                                    ||
                                    l.getStatus().equals(
                                            "EXITED"
                                    )
                                    ||
                                    l.getStatus().equals(
                                            "RETURNED"
                                    )
                            )
                            .count();

            long rejected =
                    leaves.stream()
                            .filter(l ->
                                    l.getStatus().equals(
                                            "WARDEN_REJECTED"
                                    )
                                    ||
                                    l.getStatus().equals(
                                            "HOD_REJECTED"
                                    )
                            )
                            .count();

            Map<String, Object> stats =
                    new HashMap<>();

            stats.put(
                    "pending",
                    pending
            );

            stats.put(
                    "approved",
                    approved
            );

            stats.put(
                    "rejected",
                    rejected
            );

            stats.put(
                    "total",
                    leaves.size()
            );

            stats.put(
                    "unreadNotifications",
                    notificationService.getUnreadCount(
                            currentUser
                    )
            );

            return ResponseEntity.ok(stats);

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new HashMap<>()
            );
        }
    }


    // =========================================================
    // APPLY LEAVE
    // =========================================================

    @PostMapping("/leave/apply")
    public ResponseEntity<ApiResponse>
    applyLeave(
            @RequestBody LeaveRequest leaveRequest) {

        try {

            User currentUser =
                    authService.getCurrentUser();

            Student student =
                    studentService.getStudentByUser(
                            currentUser
                    );

            if (student == null) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Student profile not found"
                        )
                );
            }

            leaveRequest.setStudent(student);

            LeaveRequest created =
                    leaveService.createLeaveRequest(
                            leaveRequest
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leave request submitted successfully",
                            created
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            e.getMessage()
                    )
            );
        }
    }


    // =========================================================
    // GET MY LEAVES
    // =========================================================

    @GetMapping("/leaves")
    public ResponseEntity<ApiResponse>
    getMyLeaves() {

        try {

            User currentUser =
                    authService.getCurrentUser();

            Student student =
                    studentService.getStudentByUser(
                            currentUser
                    );

            List<LeaveRequest> leaves =
                    leaveService.getLeavesByStudent(
                            student
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leaves retrieved",
                            leaves
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to get leaves: "
                                    + e.getMessage()
                    )
            );
        }
    }


    // =========================================================
    // GET LEAVE BY ID
    // =========================================================

    @GetMapping("/leaves/{id}")
    public ResponseEntity<ApiResponse>
    getLeaveById(
            @PathVariable Long id) {

        try {

            User currentUser =
                    authService.getCurrentUser();

            Student student =
                    studentService.getStudentByUser(
                            currentUser
                    );

            LeaveRequest leave =
                    leaveService.getLeaveById(id);

            if (leave == null) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Leave not found"
                        )
                );
            }

            // Verify ownership
            if (!leave.getStudent()
                    .getId()
                    .equals(student.getId())) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Unauthorized"
                        )
                );
            }

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leave retrieved",
                            leave
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to get leave: "
                                    + e.getMessage()
                    )
            );
        }
    }


    // =========================================================
    // CANCEL LEAVE REQUEST
    // =========================================================

    @PutMapping("/leaves/{id}/cancel")
    public ResponseEntity<ApiResponse>
    cancelLeave(
            @PathVariable Long id) {

        try {

            User currentUser =
                    authService.getCurrentUser();

            if (currentUser == null) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "User not authenticated"
                        )
                );
            }

            Student student =
                    studentService.getStudentByUser(
                            currentUser
                    );

            if (student == null) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Student profile not found"
                        )
                );
            }

            LeaveRequest cancelledLeave =
                    leaveService.cancelLeaveRequest(
                            id,
                            student
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leave request cancelled successfully",
                            cancelledLeave
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            e.getMessage()
                    )
            );
        }
    }


    // =========================================================
    // NOTIFICATIONS
    // =========================================================

    @GetMapping("/notifications")
    public ResponseEntity<List<Notification>>
    getNotifications() {

        User currentUser =
                authService.getCurrentUser();

        return ResponseEntity.ok(
                notificationService.getUserNotifications(
                        currentUser
                )
        );
    }


    @GetMapping("/notifications/unread")
    public ResponseEntity<List<Notification>>
    getUnreadNotifications() {

        User currentUser =
                authService.getCurrentUser();

        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(
                        currentUser
                )
        );
    }


    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse>
    markNotificationAsRead(
            @PathVariable Long id) {

        try {

            notificationService.markAsRead(id);

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Notification marked as read"
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to mark as read"
                    )
            );
        }
    }


    @PutMapping("/notifications/mark-all-read")
    public ResponseEntity<ApiResponse>
    markAllNotificationsAsRead() {

        User currentUser =
                authService.getCurrentUser();

        notificationService.markAllAsRead(
                currentUser
        );

        return ResponseEntity.ok(
                new ApiResponse(
                        true,
                        "All notifications marked as read"
                )
        );
    }

}