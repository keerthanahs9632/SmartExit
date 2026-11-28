package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.User;
import com.smartexit.repository.UserRepository;
import com.smartexit.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/staff/availability")
public class StaffAvailabilityController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    // =========================================================
    // GET CURRENT STAFF AVAILABILITY
    // =========================================================

    @GetMapping
    public ResponseEntity<ApiResponse> getAvailability() {

        try {

            User currentUser = authService.getCurrentUser();

            String role = currentUser.getRole();

            if (!isStaffRole(role)) {
                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Only Warden, HOD and HOD Alternate can use availability"
                        )
                );
            }

            boolean available =
                    Boolean.TRUE.equals(currentUser.getAvailableToday())
                    && LocalDate.now().equals(
                            currentUser.getAvailabilityDate()
                    );

            Map<String, Object> data = new HashMap<>();

            data.put("availableToday", available);

            data.put(
                    "availabilityDate",
                    currentUser.getAvailabilityDate()
            );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Availability retrieved",
                            data
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to get availability: "
                                    + e.getMessage()
                    )
            );
        }
    }

    // =========================================================
    // UPDATE CURRENT STAFF AVAILABILITY
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse> updateAvailability(
            @RequestBody Map<String, Boolean> request) {

        try {

            User currentUser = authService.getCurrentUser();

            String role = currentUser.getRole();

            if (!isStaffRole(role)) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Only Warden, HOD and HOD Alternate can update availability"
                        )
                );
            }

            Boolean available = request.get("available");

            if (available == null) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Availability value is required"
                        )
                );
            }

            // -------------------------------------------------
            // MARK AVAILABLE
            // -------------------------------------------------

            if (available) {

                currentUser.setAvailableToday(true);

                currentUser.setAvailabilityDate(
                        LocalDate.now()
                );

            }

            // -------------------------------------------------
            // MARK UNAVAILABLE
            // -------------------------------------------------

            else {

                currentUser.setAvailableToday(false);

                currentUser.setAvailabilityDate(null);
            }

            User savedUser =
                    userRepository.save(currentUser);

            Map<String, Object> data = new HashMap<>();

            data.put(
                    "availableToday",
                    savedUser.getAvailableToday()
            );

            data.put(
                    "availabilityDate",
                    savedUser.getAvailabilityDate()
            );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            available
                                    ? "You are marked available for today"
                                    : "You are marked unavailable for today",
                            data
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to update availability: "
                                    + e.getMessage()
                    )
            );
        }
    }

    // =========================================================
    // CHECK VALID STAFF ROLE
    // =========================================================

    private boolean isStaffRole(String role) {

        return "WARDEN".equals(role)
                || "HOD".equals(role)
                || "HOD_ALTERNATE".equals(role);
    }
}