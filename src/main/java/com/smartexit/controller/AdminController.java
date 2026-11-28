package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.service.GateService;
import com.smartexit.service.LeaveService;
import com.smartexit.service.StudentService;
import com.smartexit.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private StudentService studentService;

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private GateService gateService;


    // ============================================================
    // DASHBOARD STATS
    // ============================================================

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {

        Map<String, Object> stats = new HashMap<>();

        stats.put(
                "totalStudents",
                studentService.getTotalStudentsCount()
        );

        stats.put(
                "totalUsers",
                userService.getTotalUsersCount()
        );

        stats.put(
                "pendingLeaves",
                leaveService.getPendingLeavesCount()
        );

        stats.put(
                "wardenApproved",
                leaveService.getWardenApprovedCount()
        );

        stats.put(
                "hodApproved",
                leaveService.getHodApprovedCount()
        );

        stats.put(
                "rejectedLeaves",
                leaveService.getRejectedCount()
        );

        stats.put(
                "studentsOutside",
                gateService.getStudentsCurrentlyOutside()
        );

        stats.put(
                "todayExits",
                gateService.getTodayExitsCount()
        );

        stats.put(
                "todayReturns",
                gateService.getTodayReturnsCount()
        );

        stats.put(
                "activeUsers",
                userService.getActiveUsersCount()
        );

        return ResponseEntity.ok(stats);
    }


    // ============================================================
    // USER MANAGEMENT
    // ============================================================

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                userService.getAllUsers()
        );
    }


    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(
            @PathVariable Long id) {

        User user =
                userService.getUserById(id);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(user);
    }


    @PostMapping("/users")
    public ResponseEntity<ApiResponse> createUser(
            @RequestBody User user) {

        try {

            if (user.getUsername() == null
                    || user.getUsername().trim().isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Username is required"
                        )
                );
            }


            if (user.getEmail() == null
                    || user.getEmail().trim().isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Email is required"
                        )
                );
            }


            if (user.getFullName() == null
                    || user.getFullName().trim().isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Full name is required"
                        )
                );
            }


            if (user.getRole() == null
                    || user.getRole().trim().isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Role is required"
                        )
                );
            }


            if (userService.existsByUsername(
                    user.getUsername())) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Username already exists"
                        )
                );
            }


            if (userService.existsByEmail(
                    user.getEmail())) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Email already exists"
                        )
                );
            }


            /*
             * Department is required for:
             *
             * HOD
             * HOD_ALTERNATE
             *
             * because leave requests must be assigned
             * according to the student's department.
             */

            if (isDepartmentRequired(user.getRole())) {

                if (user.getDepartment() == null
                        || user.getDepartment().trim().isEmpty()) {

                    return ResponseEntity.ok(
                            new ApiResponse(
                                    false,
                                    "Department is required for HOD and HOD Alternate Professor"
                            )
                    );
                }

                user.setDepartment(
                        user.getDepartment().trim()
                );
            }


            User createdUser =
                    userService.createUser(user);

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "User created successfully",
                            createdUser
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to create user: "
                                    + e.getMessage()
                    )
            );
        }
    }


    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse> updateUser(
            @PathVariable Long id,
            @RequestBody User user) {

        try {

            if (user.getRole() != null
                    && isDepartmentRequired(
                            user.getRole())) {

                if (user.getDepartment() == null
                        || user.getDepartment().trim().isEmpty()) {

                    return ResponseEntity.ok(
                            new ApiResponse(
                                    false,
                                    "Department is required for HOD and HOD Alternate Professor"
                            )
                    );
                }

                user.setDepartment(
                        user.getDepartment().trim()
                );
            }


            User updatedUser =
                    userService.updateUser(id, user);

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "User updated successfully",
                            updatedUser
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to update user: "
                                    + e.getMessage()
                    )
            );
        }
    }


    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse> deleteUser(
            @PathVariable Long id) {

        try {

            userService.deleteUser(id);

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "User deleted successfully"
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to delete user: "
                                    + e.getMessage()
                    )
            );
        }
    }


    // ============================================================
    // STUDENT MANAGEMENT
    // ============================================================

    @GetMapping("/students")
    public ResponseEntity<List<Student>> getAllStudents() {

        return ResponseEntity.ok(
                studentService.getAllStudents()
        );
    }


    @GetMapping("/students/{id}")
    public ResponseEntity<Student> getStudentById(
            @PathVariable Long id) {

        Student student =
                studentService.getStudentById(id);

        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(student);
    }


    @PostMapping("/students")
    public ResponseEntity<ApiResponse> createStudent(
            @RequestBody Map<String, Object> request) {

        try {

            Object userObject =
                    request.get("user");

            Object studentObject =
                    request.get("student");


            if (!(userObject instanceof Map)
                    || !(studentObject instanceof Map)) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Invalid student request data"
                        )
                );
            }


            Map<?, ?> userData =
                    (Map<?, ?>) userObject;

            Map<?, ?> studentData =
                    (Map<?, ?>) studentObject;


            String username =
                    getString(userData, "username");

            String email =
                    getString(userData, "email");

            String password =
                    getString(userData, "password");

            String fullName =
                    getString(userData, "fullName");

            String phone =
                    getString(userData, "phone");


            if (username.isEmpty()
                    || email.isEmpty()
                    || password.isEmpty()
                    || fullName.isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Student user details are incomplete"
                        )
                );
            }


            if (userService.existsByUsername(username)) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Username already exists"
                        )
                );
            }


            if (userService.existsByEmail(email)) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Email already exists"
                        )
                );
            }


            User user = new User();

            user.setUsername(username);
            user.setEmail(email);
            user.setPassword(password);
            user.setFullName(fullName);
            user.setPhone(phone);
            user.setRole("STUDENT");
            user.setEnabled(true);
            user.setAvailableToday(false);


            User createdUser =
                    userService.createUser(user);


            String usn =
                    getString(studentData, "usn");

            String department =
                    getString(studentData, "department");

            String semester =
                    getString(studentData, "semester");

            String parentName =
                    getString(studentData, "parentName");

            String relationship =
                    getString(studentData, "relationship");

            String parentPhone =
                    getString(studentData, "parentPhone");

            String parentEmail =
                    getString(studentData, "parentEmail");

            String hostelBlock =
                    getString(studentData, "hostelBlock");

            String roomNumber =
                    getString(studentData, "roomNumber");


            if (usn.isEmpty()
                    || department.isEmpty()
                    || semester.isEmpty()
                    || parentName.isEmpty()
                    || relationship.isEmpty()
                    || parentPhone.isEmpty()) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "Required student details are missing"
                        )
                );
            }


            if (studentService.existsByUsn(usn)) {

                return ResponseEntity.ok(
                        new ApiResponse(
                                false,
                                "USN already exists"
                        )
                );
            }


            Student student =
                    new Student();

            student.setUser(createdUser);
            student.setUsn(usn);
            student.setDepartment(department);
            student.setSemester(semester);
            student.setParentName(parentName);
            student.setRelationship(relationship);
            student.setParentPhone(parentPhone);
            student.setParentEmail(parentEmail);
            student.setHostelBlock(hostelBlock);
            student.setRoomNumber(roomNumber);


            Student createdStudent =
                    studentService.createStudent(student);


            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Student created successfully",
                            createdStudent
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to create student: "
                                    + e.getMessage()
                    )
            );
        }
    }


    @PutMapping("/students/{id}")
    public ResponseEntity<ApiResponse> updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        try {

            Student updatedStudent =
                    studentService.updateStudent(
                            id,
                            student
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Student updated successfully",
                            updatedStudent
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to update student: "
                                    + e.getMessage()
                    )
            );
        }
    }


    // ============================================================
    // STUDENT PHOTO
    // ============================================================

    @PostMapping("/students/{id}/photo")
    public ResponseEntity<ApiResponse> uploadStudentPhoto(
            @PathVariable Long id,
            @RequestParam("photo") MultipartFile file) {

        try {

            String photoPath =
                    studentService.uploadPhoto(
                            id,
                            file
                    );

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Photo uploaded successfully",
                            photoPath
                    )
            );

        } catch (Exception e) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Failed to upload photo: "
                                    + e.getMessage()
                    )
            );
        }
    }


    // ============================================================
    // LEAVE REQUESTS
    // ============================================================

    @GetMapping("/leaves")
    public ResponseEntity<ApiResponse> getAllLeaves() {

        return ResponseEntity.ok(
                new ApiResponse(
                        true,
                        "Leaves retrieved",
                        leaveService.getAllLeaves()
                )
        );
    }


    // ============================================================
    // GATE RECORDS
    // ============================================================

    @GetMapping("/gate-records")
    public ResponseEntity<ApiResponse> getAllGateRecords() {

        return ResponseEntity.ok(
                new ApiResponse(
                        true,
                        "Records retrieved",
                        gateService.getAllRecords()
                )
        );
    }


    // ============================================================
    // HELPER METHODS
    // ============================================================

    private boolean isDepartmentRequired(
            String role) {

        return "HOD".equalsIgnoreCase(role)
                || "HOD_ALTERNATE".equalsIgnoreCase(role);
    }


    private String getString(
            Map<?, ?> map,
            String key) {

        Object value =
                map.get(key);

        if (value == null) {
            return "";
        }

        return value.toString().trim();
    }
}