package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.User;
import com.smartexit.service.AuthService;
import com.smartexit.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/warden")
public class WardenController {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private AuthService authService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        List<LeaveRequest> allLeaves = leaveService.getAllLeaves();
        
        long pending = allLeaves.stream().filter(l -> l.getStatus().equals("PENDING_WARDEN")).count();
        long approved = allLeaves.stream().filter(l -> 
            l.getWardenId() != null && !l.getStatus().equals("WARDEN_REJECTED")).count();
        long rejected = allLeaves.stream().filter(l -> l.getStatus().equals("WARDEN_REJECTED")).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("pending", pending);
        stats.put("approved", approved);
        stats.put("rejected", rejected);
        stats.put("total", allLeaves.size());
        
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/leaves/pending")
    public ResponseEntity<ApiResponse> getPendingLeaves() {
        try {
            List<LeaveRequest> leaves = leaveService.getPendingWardenLeaves();
            return ResponseEntity.ok(new ApiResponse(true, "Pending leaves retrieved", leaves));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get leaves: " + e.getMessage()));
        }
    }

    @GetMapping("/leaves")
    public ResponseEntity<ApiResponse> getAllLeaves() {
        try {
            List<LeaveRequest> leaves = leaveService.getAllLeaves();
            return ResponseEntity.ok(new ApiResponse(true, "All leaves retrieved", leaves));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get leaves: " + e.getMessage()));
        }
    }

    @GetMapping("/leaves/{id}")
    public ResponseEntity<ApiResponse> getLeaveById(@PathVariable Long id) {
        try {
            LeaveRequest leave = leaveService.getLeaveById(id);
            if (leave == null) {
                return ResponseEntity.ok(new ApiResponse(false, "Leave not found"));
            }
            return ResponseEntity.ok(new ApiResponse(true, "Leave retrieved", leave));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get leave: " + e.getMessage()));
        }
    }

    @PostMapping("/leaves/{id}/approve")
    public ResponseEntity<ApiResponse> approveLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            User currentUser = authService.getCurrentUser();
            String remarks = request.getOrDefault("remarks", "Approved");
            
            LeaveRequest leave = leaveService.approveByWarden(id, currentUser.getId(), remarks);
            return ResponseEntity.ok(new ApiResponse(true, "Leave approved successfully", leave));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, e.getMessage()));
        }
    }

    @PostMapping("/leaves/{id}/reject")
    public ResponseEntity<ApiResponse> rejectLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            User currentUser = authService.getCurrentUser();
            String remarks = request.get("remarks");
            
            if (remarks == null || remarks.trim().isEmpty()) {
                return ResponseEntity.ok(new ApiResponse(false, "Rejection reason is required"));
            }
            
            LeaveRequest leave = leaveService.rejectByWarden(id, currentUser.getId(), remarks);
            return ResponseEntity.ok(new ApiResponse(true, "Leave rejected", leave));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, e.getMessage()));
        }
    }
}
