package com.smartexit.controller;

import com.google.zxing.WriterException;
import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.User;
import com.smartexit.service.AuthService;
import com.smartexit.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hod")
public class HODController {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private AuthService authService;


    // =========================================================
    // DASHBOARD STATS
    // =========================================================

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {

        User currentUser =
                authService.getCurrentUser();

        Long approverId =
                currentUser.getId();

        List<LeaveRequest> assignedLeaves =
                leaveService.getLeavesAssignedToApprover(
                        approverId
                );

        long pending =
                assignedLeaves.stream()
                        .filter(l ->
                                "PENDING_HOD".equals(
                                        l.getStatus()
                                ))
                        .count();

        long approved =
                assignedLeaves.stream()
                        .filter(l ->
                                "HOD_APPROVED".equals(
                                        l.getStatus()
                                )
                                || "EXITED".equals(
                                        l.getStatus()
                                )
                                || "RETURNED".equals(
                                        l.getStatus()
                                ))
                        .count();

        long rejected =
                assignedLeaves.stream()
                        .filter(l ->
                                "HOD_REJECTED".equals(
                                        l.getStatus()
                                ))
                        .count();

        Map<String, Object> stats =
                new HashMap<>();

        stats.put("pending", pending);
        stats.put("approved", approved);
        stats.put("rejected", rejected);
        stats.put("total", assignedLeaves.size());

        return ResponseEntity.ok(stats);
    }


    // =========================================================
    // PENDING LEAVES
    // =========================================================

    @GetMapping("/leaves/pending")
    public ResponseEntity<ApiResponse> getPendingLeaves() {

        try {

            User currentUser =
                    authService.getCurrentUser();

            List<LeaveRequest> leaves =
                    leaveService.getPendingHODLeaves(
                            currentUser.getId()
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Pending leaves retrieved",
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
    // ASSIGNED LEAVES
    // =========================================================

    @GetMapping("/leaves")
    public ResponseEntity<ApiResponse> getAllLeaves() {

        try {

            User currentUser =
                    authService.getCurrentUser();

            List<LeaveRequest> leaves =
                    leaveService.getLeavesAssignedToApprover(
                            currentUser.getId()
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Assigned leaves retrieved",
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
    public ResponseEntity<ApiResponse> getLeaveById(
            @PathVariable Long id) {

        try {

            User currentUser =
                    authService.getCurrentUser();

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

            // -------------------------------------------------
            // SECURITY CHECK
            // -------------------------------------------------

            if (leave.getHodId() == null
                    || !leave.getHodId().equals(
                            currentUser.getId()
                    )) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "This leave request is not assigned to you"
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
    // APPROVE LEAVE
    // =========================================================

    @PostMapping("/leaves/{id}/approve")
    public ResponseEntity<ApiResponse> approveLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {

            User currentUser =
                    authService.getCurrentUser();

            String remarks =
                    request.getOrDefault(
                            "remarks",
                            "Approved"
                    );

            LeaveRequest leave =
                    leaveService.approveByHOD(
                            id,
                            currentUser.getId(),
                            remarks
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leave approved successfully. QR code generated.",
                            leave
                    )
            );

        } catch (WriterException | IOException e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to generate QR code: "
                                    + e.getMessage()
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
    // REJECT LEAVE
    // =========================================================

    @PostMapping("/leaves/{id}/reject")
    public ResponseEntity<ApiResponse> rejectLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {

            User currentUser =
                    authService.getCurrentUser();

            String remarks =
                    request.get("remarks");

            if (remarks == null
                    || remarks.trim().isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Rejection reason is required"
                        )
                );
            }

            LeaveRequest leave =
                    leaveService.rejectByHOD(
                            id,
                            currentUser.getId(),
                            remarks
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Leave rejected",
                            leave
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
}