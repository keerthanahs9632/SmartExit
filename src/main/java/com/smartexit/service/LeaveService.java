package com.smartexit.service;

import com.google.zxing.WriterException;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.repository.GateRecordRepository;
import com.smartexit.repository.LeaveRequestRepository;
import com.smartexit.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeaveService {

    @Autowired
    private LeaveRequestRepository leaveRepository;

    @Autowired
    private GateRecordRepository gateRecordRepository;

    @Autowired
    private QRCodeService qrCodeService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;


    // =========================================================
    // CREATE LEAVE REQUEST
    // =========================================================

    public LeaveRequest createLeaveRequest(LeaveRequest leaveRequest) {

        // Validate return date
        if (leaveRequest.getReturnDate().isBefore(leaveRequest.getExitDate())
                || leaveRequest.getReturnDate().isEqual(leaveRequest.getExitDate())) {

            throw new RuntimeException(
                    "Return date must be at least one day after exit date"
            );
        }

        // -----------------------------------------------------
        // VALIDATE LEAVE SUBMISSION DATE
        // -----------------------------------------------------

        LocalDate today = LocalDate.now();
        LocalDate exitDate = leaveRequest.getExitDate();

        long daysDifference =
                java.time.temporal.ChronoUnit.DAYS.between(
                        today,
                        exitDate
                );

        /*
         * Student can submit:
         *
         * 0 days before  -> same day
         * 1 day before   -> one day before
         * 2 days before  -> two days before
         *
         * More than 2 days before is not allowed.
         * Past exit dates are not allowed.
         */
        if (daysDifference < 0 || daysDifference > 2) {

            throw new RuntimeException(
                    "Leave can be submitted only on the exit date or up to 2 days before the exit date"
            );
        }

        // New leave request always starts with Warden
        leaveRequest.setStatus("PENDING_WARDEN");

        return leaveRepository.save(leaveRequest);
    }


    // =========================================================
    // CANCEL LEAVE REQUEST BY STUDENT
    // =========================================================

    public LeaveRequest cancelLeaveRequest(
            Long leaveId,
            Student student) {

        LeaveRequest leave =
                leaveRepository.findById(leaveId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Leave request not found"
                                )
                        );

        // -----------------------------------------------------
        // VERIFY OWNERSHIP
        // -----------------------------------------------------

        if (leave.getStudent() == null
                || !leave.getStudent().getId().equals(student.getId())) {

            throw new RuntimeException(
                    "You are not authorized to cancel this leave request"
            );
        }

        // -----------------------------------------------------
        // CHECK WHETHER CANCELLATION IS ALLOWED
        // -----------------------------------------------------

        if (!"PENDING_WARDEN".equals(leave.getStatus())
                && !"PENDING_HOD".equals(leave.getStatus())) {

            throw new RuntimeException(
                    "This leave request cannot be cancelled because it has already been approved, rejected, or cancelled"
            );
        }

        // -----------------------------------------------------
        // CANCEL LEAVE
        // -----------------------------------------------------

        leave.setStatus("CANCELLED");

        LeaveRequest savedLeave =
                leaveRepository.save(leave);

        // -----------------------------------------------------
        // NOTIFY STUDENT
        // -----------------------------------------------------

        notificationService.notifyStudent(
                leave.getStudent(),

                "Leave Request Cancelled",

                "Your leave request from "
                        + leave.getExitDate()
                        + " to "
                        + leave.getReturnDate()
                        + " has been cancelled successfully.",

                "SUCCESS"
        );

        return savedLeave;
    }


    // =========================================================
    // APPROVE BY WARDEN
    // =========================================================

    public LeaveRequest approveByWarden(
            Long leaveId,
            Long wardenId,
            String remarks) {

        LeaveRequest leave =
                leaveRepository.findById(leaveId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Leave request not found"
                                )
                        );

        // -----------------------------------------------------
        // CHECK STATUS
        // -----------------------------------------------------

        if (!"PENDING_WARDEN".equals(leave.getStatus())) {

            throw new RuntimeException(
                    "Leave is not pending warden approval"
            );
        }

        // =====================================================
        // EMERGENCY LEAVE
        // =====================================================

        /*
         * Emergency leave requires only Warden approval.
         *
         * HOD / HOD Alternate approval is skipped.
         *
         * After Warden approves:
         *     Status -> HOD_APPROVED
         *     QR Token -> Generated
         *     QR Code -> Generated
         *
         * This allows the student to use the digital leave pass
         * immediately after Warden approval.
         */

        if ("EMERGENCY".equalsIgnoreCase(
                leave.getLeaveType())) {

            // -------------------------------------------------
            // WARDEN APPROVAL
            // -------------------------------------------------

            leave.setWardenId(
                    wardenId
            );

            leave.setWardenApprovalDate(
                    LocalDateTime.now()
            );

            leave.setWardenRemarks(
                    remarks
            );

            // -------------------------------------------------
            // HOD IS NOT REQUIRED
            // -------------------------------------------------

            leave.setHodId(null);

            leave.setHodAlternate(false);

            // -------------------------------------------------
            // MARK AS FULLY APPROVED
            // -------------------------------------------------

            leave.setStatus(
                    "HOD_APPROVED"
            );

            // -------------------------------------------------
            // GENERATE QR TOKEN
            // -------------------------------------------------

            String qrToken =
                    qrCodeService.generateQRToken();

            // -------------------------------------------------
            // GENERATE QR IMAGE
            // -------------------------------------------------

            try {

                String qrCodeImage =
                        qrCodeService.generateQRCodeImage(
                                qrToken
                        );

                // -------------------------------------------------
                // SAVE QR DETAILS
                // -------------------------------------------------

                leave.setQrToken(
                        qrToken
                );

                leave.setQrCode(
                        qrCodeImage
                );

            } catch (WriterException | IOException e) {

                throw new RuntimeException(
                        "Failed to generate QR code",
                        e
                );
            }

            LeaveRequest savedEmergencyLeave =
                    leaveRepository.save(leave);

            // -------------------------------------------------
            // NOTIFY STUDENT
            // -------------------------------------------------

            notificationService.notifyStudent(
                    leave.getStudent(),

                    "Emergency Leave Approved",

                    "Your emergency leave request has been approved by the warden. HOD approval is not required. Your digital leave pass is now available.",

                    "SUCCESS"
            );

            // -------------------------------------------------
            // NOTIFY PARENT
            // -------------------------------------------------

            notificationService.notifyParent(
                    leave.getStudent(),

                    "Emergency Leave Approved",

                    "Emergency leave application for "
                            + leave.getStudent()
                                .getUser()
                                .getFullName()
                            + " from "
                            + leave.getExitDate()
                            + " to "
                            + leave.getReturnDate()
                            + " has been approved by the warden."
            );

            return savedEmergencyLeave;
        }


        // =====================================================
        // NORMAL LEAVE
        // =====================================================

        // -----------------------------------------------------
        // GET STUDENT DEPARTMENT
        // -----------------------------------------------------

        String studentDepartment =
                leave.getStudent()
                        .getDepartment();

        if (studentDepartment == null
                || studentDepartment.trim().isEmpty()) {

            throw new RuntimeException(
                    "Student department is not available"
            );
        }

        studentDepartment =
                studentDepartment.trim();

        // -----------------------------------------------------
        // FIND AVAILABLE HOD
        // -----------------------------------------------------

        User selectedApprover = null;

        /*
         * Get all HOD users first.
         *
         * We check the department manually so that:
         * CSE = cse
         * cse = CSE
         *
         * are treated as the same department.
         */
        List<User> hods =
                userRepository.findByRole("HOD");

        for (User hod : hods) {

            // HOD must have a department
            if (hod.getDepartment() == null
                    || hod.getDepartment().trim().isEmpty()) {

                continue;
            }

            // Check same department
            boolean sameDepartment =
                    hod.getDepartment()
                            .trim()
                            .equalsIgnoreCase(
                                    studentDepartment
                            );

            // Check whether HOD is available today
            boolean available =
                    Boolean.TRUE.equals(
                            hod.getEnabled()
                    )
                    && Boolean.TRUE.equals(
                            hod.getAvailableToday()
                    )
                    && LocalDate.now().equals(
                            hod.getAvailabilityDate()
                    );

            // Select HOD only when all conditions are satisfied
            if (sameDepartment && available) {

                selectedApprover = hod;

                break;
            }
        }

        // -----------------------------------------------------
        // FIND HOD ALTERNATE IF HOD IS NOT AVAILABLE
        // -----------------------------------------------------

        boolean usingAlternate = false;

        if (selectedApprover == null) {

            List<User> alternates =
                    userRepository.findByRole(
                            "HOD_ALTERNATE"
                    );

            for (User alternate : alternates) {

                // Alternate must have a department
                if (alternate.getDepartment() == null
                        || alternate.getDepartment()
                                .trim()
                                .isEmpty()) {

                    continue;
                }

                // Check same department
                boolean sameDepartment =
                        alternate.getDepartment()
                                .trim()
                                .equalsIgnoreCase(
                                        studentDepartment
                                );

                // Check whether alternate is available today
                boolean available =
                        Boolean.TRUE.equals(
                                alternate.getEnabled()
                    )
                    && Boolean.TRUE.equals(
                            alternate.getAvailableToday()
                    )
                    && LocalDate.now().equals(
                            alternate.getAvailabilityDate()
                    );

                // Select alternate only when all conditions are satisfied
                if (sameDepartment && available) {

                    selectedApprover = alternate;

                    usingAlternate = true;

                    break;
                }
            }
        }

        // -----------------------------------------------------
        // NO HOD OR ALTERNATE AVAILABLE
        // -----------------------------------------------------

        if (selectedApprover == null) {

            throw new RuntimeException(
                    "HOD is not available and no HOD Alternate Professor is available today"
            );
        }

        // -----------------------------------------------------
        // WARDEN APPROVAL
        // -----------------------------------------------------

        leave.setStatus("PENDING_HOD");

        leave.setWardenId(
                wardenId
        );

        leave.setWardenApprovalDate(
                LocalDateTime.now()
        );

        leave.setWardenRemarks(
                remarks
        );

        // -----------------------------------------------------
        // ASSIGN HOD / HOD ALTERNATE
        // -----------------------------------------------------

        leave.setHodId(
                selectedApprover.getId()
        );

        leave.setHodAlternate(
                usingAlternate
        );

        LeaveRequest savedLeave =
                leaveRepository.save(leave);

        // -----------------------------------------------------
        // NOTIFY STUDENT
        // -----------------------------------------------------

        String approverType =
                usingAlternate
                        ? "HOD Alternate Professor"
                        : "HOD";

        notificationService.notifyStudent(
                leave.getStudent(),

                "Leave Approved by Warden",

                "Your leave request has been approved by the warden and forwarded to "
                        + approverType
                        + " for final approval.",

                "SUCCESS"
        );

        return savedLeave;
    }


    // =========================================================
    // REJECT BY WARDEN
    // =========================================================

    public LeaveRequest rejectByWarden(
            Long leaveId,
            Long wardenId,
            String remarks) {

        LeaveRequest leave =
                leaveRepository.findById(leaveId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Leave request not found"
                                )
                        );

        // -----------------------------------------------------
        // CHECK STATUS
        // -----------------------------------------------------

        if (!"PENDING_WARDEN".equals(leave.getStatus())) {

            throw new RuntimeException(
                    "Leave is not pending warden approval"
            );
        }

        // -----------------------------------------------------
        // UPDATE REJECTION DETAILS
        // -----------------------------------------------------

        leave.setStatus("WARDEN_REJECTED");

        leave.setWardenId(
                wardenId
        );

        leave.setWardenApprovalDate(
                LocalDateTime.now()
        );

        leave.setWardenRemarks(
                remarks
        );

        LeaveRequest savedLeave =
                leaveRepository.save(leave);

        // -----------------------------------------------------
        // NOTIFY STUDENT
        // -----------------------------------------------------

        notificationService.notifyStudent(
                leave.getStudent(),

                "Leave Rejected by Warden",

                "Your leave request has been rejected. Reason: "
                        + remarks,

                "ERROR"
        );

        // -----------------------------------------------------
        // NOTIFY PARENT
        // -----------------------------------------------------

        notificationService.notifyParent(
                leave.getStudent(),

                "Leave Application Rejected",

                "Leave application for "
                        + leave.getStudent()
                            .getUser()
                            .getFullName()
                        + " has been rejected by the warden."
        );

        return savedLeave;
    }


    // =========================================================
    // APPROVE BY HOD / HOD ALTERNATE
    // =========================================================

    public LeaveRequest approveByHOD(
            Long leaveId,
            Long hodId,
            String remarks)
            throws WriterException, IOException {

        LeaveRequest leave =
                leaveRepository.findById(leaveId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Leave request not found"
                                )
                        );

        // -----------------------------------------------------
        // CHECK STATUS
        // -----------------------------------------------------

        if (!"PENDING_HOD".equals(leave.getStatus())) {

            throw new RuntimeException(
                    "Leave is not pending HOD approval"
            );
        }

        // -----------------------------------------------------
        // VERIFY ASSIGNED APPROVER
        // -----------------------------------------------------

        if (leave.getHodId() == null
                || !leave.getHodId().equals(hodId)) {

            throw new RuntimeException(
                    "This leave request is not assigned to you"
            );
        }

        // -----------------------------------------------------
        // HOD APPROVAL
        // -----------------------------------------------------

        leave.setStatus("HOD_APPROVED");

        leave.setHodId(
                hodId
        );

        leave.setHodApprovalDate(
                LocalDateTime.now()
        );

        leave.setHodRemarks(
                remarks
        );

        // =====================================================
        // GENERATE QR TOKEN
        // =====================================================

        String qrToken =
                qrCodeService.generateQRToken();

        // =====================================================
        // GENERATE QR IMAGE
        // =====================================================

        String qrCodeImage =
                qrCodeService.generateQRCodeImage(
                        qrToken
                );

        // =====================================================
        // SAVE QR DETAILS
        // =====================================================

        leave.setQrToken(
                qrToken
        );

        leave.setQrCode(
                qrCodeImage
        );

        LeaveRequest savedLeave =
                leaveRepository.save(leave);

        // =====================================================
        // NOTIFY STUDENT
        // =====================================================

        notificationService.notifyStudent(
                leave.getStudent(),

                "Leave Approved - Final",

                "Your leave request has been fully approved. You can now download your leave slip.",

                "SUCCESS"
        );

        // =====================================================
        // NOTIFY PARENT
        // =====================================================

        notificationService.notifyParent(
                leave.getStudent(),

                "Leave Application Approved",

                "Leave application for "
                        + leave.getStudent()
                            .getUser()
                            .getFullName()
                        + " from "
                        + leave.getExitDate()
                        + " to "
                        + leave.getReturnDate()
                        + " has been approved."
        );

        return savedLeave;
    }


    // =========================================================
    // REJECT BY HOD / HOD ALTERNATE
    // =========================================================

    public LeaveRequest rejectByHOD(
            Long leaveId,
            Long hodId,
            String remarks) {

        LeaveRequest leave =
                leaveRepository.findById(leaveId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Leave request not found"
                                )
                        );

        // -----------------------------------------------------
        // CHECK STATUS
        // -----------------------------------------------------

        if (!"PENDING_HOD".equals(leave.getStatus())) {

            throw new RuntimeException(
                    "Leave is not pending HOD approval"
            );
        }

        // -----------------------------------------------------
        // VERIFY ASSIGNED APPROVER
        // -----------------------------------------------------

        if (leave.getHodId() == null
                || !leave.getHodId().equals(hodId)) {

            throw new RuntimeException(
                    "This leave request is not assigned to you"
            );
        }

        // -----------------------------------------------------
        // HOD REJECTION
        // -----------------------------------------------------

        leave.setStatus("HOD_REJECTED");

        leave.setHodId(
                hodId
        );

        leave.setHodApprovalDate(
                LocalDateTime.now()
        );

        leave.setHodRemarks(
                remarks
        );

        LeaveRequest savedLeave =
                leaveRepository.save(leave);

        // -----------------------------------------------------
        // NOTIFY STUDENT
        // -----------------------------------------------------

        notificationService.notifyStudent(
                leave.getStudent(),

                "Leave Rejected by HOD",

                "Your leave request has been rejected by HOD. Reason: "
                        + remarks,

                "ERROR"
        );

        return savedLeave;
    }


    // =========================================================
    // UPDATE LEAVE STATUS
    // =========================================================

    public LeaveRequest updateLeaveStatus(
            LeaveRequest leaveRequest) {

        return leaveRepository.save(
                leaveRequest
        );
    }


    // =========================================================
    // DELETE ALL DATA RELATED TO A STUDENT'S LEAVES
    // =========================================================

    @Transactional
    public void deleteLeavesByStudent(Student student) {

        List<LeaveRequest> leaves =
                leaveRepository.findByStudent(student);

        // Delete gate records first because gate_records
        // references leave_requests.
        for (LeaveRequest leave : leaves) {

            gateRecordRepository.deleteByLeaveRequest(
                    leave
            );
        }

        // Make sure gate records are deleted before
        // deleting leave requests.
        gateRecordRepository.flush();

        // Now delete the leave requests.
        leaveRepository.deleteAll(leaves);

        leaveRepository.flush();
    }


    // =========================================================
    // GET LEAVE BY ID
    // =========================================================

    public LeaveRequest getLeaveById(
            Long id) {

        return leaveRepository
                .findById(id)
                .orElse(null);
    }


    // =========================================================
    // GET LEAVE BY QR TOKEN
    // =========================================================

    public LeaveRequest getLeaveByQRToken(
            String qrToken) {

        return leaveRepository
                .findByQrToken(qrToken)
                .orElse(null);
    }


    // =========================================================
    // GET LEAVES BY STUDENT
    // =========================================================

    public List<LeaveRequest> getLeavesByStudent(
            Student student) {

        return leaveRepository
                .findByStudentOrderByCreatedAtDesc(
                        student
                );
    }


    // =========================================================
    // GET PENDING WARDEN LEAVES
    // =========================================================

    public List<LeaveRequest> getPendingWardenLeaves() {

        return leaveRepository
                .findByStatusOrderByCreatedAtDesc(
                        "PENDING_WARDEN"
                );
    }


    // =========================================================
    // GET PENDING HOD / HOD ALTERNATE LEAVES
    // =========================================================

    public List<LeaveRequest> getPendingHODLeaves(
            Long approverId) {

        return leaveRepository
                .findByHodIdAndStatusOrderByCreatedAtDesc(
                        approverId,
                        "PENDING_HOD"
                );
    }


    // =========================================================
    // GET LEAVES ASSIGNED TO HOD / HOD ALTERNATE
    // =========================================================

    public List<LeaveRequest> getLeavesAssignedToApprover(
            Long approverId) {

        return leaveRepository
                .findByHodIdOrderByCreatedAtDesc(
                        approverId
                );
    }


    // =========================================================
    // GET ALL LEAVES
    // =========================================================

    public List<LeaveRequest> getAllLeaves() {

        return leaveRepository.findAll();
    }


    // =========================================================
    // PENDING LEAVES COUNT
    // =========================================================

    public long getPendingLeavesCount() {

        return leaveRepository
                .countByStatus(
                        "PENDING_WARDEN"
                );
    }


    // =========================================================
    // WARDEN APPROVED COUNT
    // =========================================================

    public long getWardenApprovedCount() {

        return leaveRepository
                .countWardenApproved();
    }


    // =========================================================
    // HOD APPROVED COUNT
    // =========================================================

    public long getHodApprovedCount() {

        return leaveRepository
                .countHodApproved();
    }


    // =========================================================
    // REJECTED COUNT
    // =========================================================

    public long getRejectedCount() {

        return leaveRepository
                .countRejected();
    }

}