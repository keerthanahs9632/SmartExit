package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.GateRecord;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.User;
import com.smartexit.service.AuthService;
import com.smartexit.service.GateService;
import com.smartexit.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/security")
public class SecurityController {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private GateService gateService;

    @Autowired
    private AuthService authService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("todayExits", gateService.getTodayExitsCount());
        stats.put("todayReturns", gateService.getTodayReturnsCount());
        stats.put("currentlyOutside", gateService.getStudentsCurrentlyOutside());
        
        return ResponseEntity.ok(stats);
    }

    @PostMapping("/verify-qr")
    public ResponseEntity<ApiResponse> verifyQR(@RequestBody Map<String, String> request) {
        try {
            String qrToken = request.get("qrToken");
            
            if (qrToken == null || qrToken.trim().isEmpty()) {
                return ResponseEntity.ok(new ApiResponse(false, "QR code is required"));
            }

            LeaveRequest leave = leaveService.getLeaveByQRToken(qrToken);
            
            if (leave == null) {
                return ResponseEntity.ok(new ApiResponse(false, "Invalid QR code"));
            }

            if (!leave.getStatus().equals("HOD_APPROVED") && 
                !leave.getStatus().equals("EXITED") && 
                !leave.getStatus().equals("RETURNED")) {
                return ResponseEntity.ok(new ApiResponse(false, "Leave is not approved"));
            }

            // Check if already has a gate record
            GateRecord existingRecord = gateService.getRecordByLeaveRequest(leave);
            
            Map<String, Object> data = new HashMap<>();
            data.put("leave", leave);
            data.put("student", leave.getStudent());
            data.put("gateRecord", existingRecord);
            
            if (existingRecord == null) {
                data.put("action", "EXIT");
                data.put("message", "Ready to record exit");
            } else if (existingRecord.getReturnTime() == null) {
                data.put("action", "RETURN");
                data.put("message", "Ready to record return");
            } else {
                data.put("action", "COMPLETED");
                data.put("message", "Leave cycle completed");
            }

            return ResponseEntity.ok(new ApiResponse(true, "QR verified successfully", data));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Verification failed: " + e.getMessage()));
        }
    }

    @PostMapping("/record-exit")
    public ResponseEntity<ApiResponse> recordExit(@RequestBody Map<String, String> request) {
        try {
            User currentUser = authService.getCurrentUser();
            String qrToken = request.get("qrToken");
            
            LeaveRequest leave = leaveService.getLeaveByQRToken(qrToken);
            if (leave == null) {
                return ResponseEntity.ok(new ApiResponse(false, "Invalid QR code"));
            }

            GateRecord record = gateService.recordExit(leave, currentUser.getId());
            return ResponseEntity.ok(new ApiResponse(true, "Exit recorded successfully", record));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, e.getMessage()));
        }
    }

    @PostMapping("/record-return")
    public ResponseEntity<ApiResponse> recordReturn(@RequestBody Map<String, String> request) {
        try {
            User currentUser = authService.getCurrentUser();
            String qrToken = request.get("qrToken");
            
            LeaveRequest leave = leaveService.getLeaveByQRToken(qrToken);
            if (leave == null) {
                return ResponseEntity.ok(new ApiResponse(false, "Invalid QR code"));
            }

            GateRecord record = gateService.recordReturn(leave, currentUser.getId());
            return ResponseEntity.ok(new ApiResponse(true, "Return recorded successfully", record));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, e.getMessage()));
        }
    }

    @GetMapping("/gate-records/today/exits")
    public ResponseEntity<ApiResponse> getTodayExits() {
        try {
            List<GateRecord> records = gateService.getTodayExits();
            return ResponseEntity.ok(new ApiResponse(true, "Today's exits retrieved", records));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get records: " + e.getMessage()));
        }
    }

    @GetMapping("/gate-records/today/returns")
    public ResponseEntity<ApiResponse> getTodayReturns() {
        try {
            List<GateRecord> records = gateService.getTodayReturns();
            return ResponseEntity.ok(new ApiResponse(true, "Today's returns retrieved", records));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get records: " + e.getMessage()));
        }
    }

    @GetMapping("/gate-records")
    public ResponseEntity<ApiResponse> getAllGateRecords() {
        try {
            List<GateRecord> records = gateService.getAllRecords();
            return ResponseEntity.ok(new ApiResponse(true, "All records retrieved", records));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse(false, "Failed to get records: " + e.getMessage()));
        }
    }
}
