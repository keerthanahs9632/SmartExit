package com.smartexit.service;

import com.smartexit.entity.GateRecord;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.repository.GateRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class GateService {

    @Autowired
    private GateRecordRepository gateRecordRepository;

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private NotificationService notificationService;


    // =========================================================
    // RECORD EXIT
    // =========================================================

    public GateRecord recordExit(
            LeaveRequest leaveRequest,
            Long securityId) {

        // Check if already exited
        GateRecord existingRecord =
                gateRecordRepository
                        .findByLeaveRequest(leaveRequest)
                        .orElse(null);

        if (existingRecord != null) {

            throw new RuntimeException(
                    "Exit already recorded for this leave"
            );

        }


        // Check approval status
        if (!leaveRequest.getStatus().equals("HOD_APPROVED")) {

            throw new RuntimeException(
                    "Leave is not approved for exit"
            );

        }


        // =====================================================
        // EXIT DATE VALIDATION
        // =====================================================

        LocalDate today =
                LocalDate.now();

        LocalDate approvedExitDate =
                leaveRequest.getExitDate();


        // Student cannot exit before approved exit date
        if (today.isBefore(approvedExitDate)) {

            throw new RuntimeException(
                    "Exit is not allowed before the approved exit date. " +
                    "Approved exit date: " +
                    approvedExitDate
            );

        }


        // =====================================================
        // CREATE GATE RECORD
        // =====================================================

        LocalDateTime now =
                LocalDateTime.now();


        GateRecord record =
                new GateRecord();

        record.setStudent(
                leaveRequest.getStudent()
        );

        record.setLeaveRequest(
                leaveRequest
        );

        record.setExitTime(
                now
        );

        record.setExitSecurityId(
                securityId
        );

        record.setStatus(
                "EXITED"
        );


        GateRecord savedRecord =
                gateRecordRepository.save(record);


        // =====================================================
        // UPDATE LEAVE STATUS
        // =====================================================

        leaveRequest.setStatus("EXITED");

        leaveService.updateLeaveStatus(
                leaveRequest
        );


        // =====================================================
        // NOTIFY STUDENT
        // =====================================================

        notificationService.notifyStudent(
                leaveRequest.getStudent(),

                "Exit Recorded",

                "Your exit from hostel has been recorded at "
                        + now,

                "INFO"
        );


        // =====================================================
        // NOTIFY PARENT
        // =====================================================

        notificationService.notifyParent(
                leaveRequest.getStudent(),

                "Student Exit Alert",

                leaveRequest.getStudent()
                        .getUser()
                        .getFullName()
                        + " has exited the hostel at "
                        + now
        );


        return savedRecord;
    }


    // =========================================================
    // RECORD RETURN
    // =========================================================

    public GateRecord recordReturn(
            LeaveRequest leaveRequest,
            Long securityId) {

        // Find existing exit record
        GateRecord record =
                gateRecordRepository
                        .findByLeaveRequest(leaveRequest)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "No exit record found"
                                )
                        );


        // Check if return already recorded
        if (record.getReturnTime() != null) {

            throw new RuntimeException(
                    "Return already recorded"
            );

        }


        // =====================================================
        // RETURN DATE VALIDATION
        // =====================================================

        LocalDate today =
                LocalDate.now();

        LocalDate approvedReturnDate =
                leaveRequest.getReturnDate();


        // Student cannot return before approved return date
        if (today.isBefore(approvedReturnDate)) {

            throw new RuntimeException(
                    "Return is not allowed before the approved return date. " +
                    "Approved return date: "
                    + approvedReturnDate
            );

        }


        // =====================================================
        // DETERMINE RETURN STATUS
        // =====================================================

        String returnStatus;


        if (today.isEqual(approvedReturnDate)) {

            // Example:
            // Approved return date = 28 Nov
            // Actual return = 28 Nov 5:00 AM
            //
            // Result = ON TIME

            returnStatus = "ON TIME";

        }

        else {

            // Example:
            // Approved return date = 28 Nov
            // Actual return = 29 Nov
            //
            // Result = LATE RETURN

            returnStatus = "LATE RETURN";

        }


        // =====================================================
        // CREATE RETURN RECORD
        // =====================================================

        LocalDateTime now =
                LocalDateTime.now();


        record.setReturnTime(
                now
        );

        record.setReturnSecurityId(
                securityId
        );

        record.setStatus(
                "RETURNED"
        );


        // Save gate record
        GateRecord savedRecord =
                gateRecordRepository.save(record);


        // =====================================================
        // UPDATE LEAVE STATUS
        // =====================================================

        leaveRequest.setStatus(
                "RETURNED"
        );

        leaveService.updateLeaveStatus(
                leaveRequest
        );


        // =====================================================
        // NOTIFY STUDENT
        // =====================================================

        notificationService.notifyStudent(
                leaveRequest.getStudent(),

                "Return Recorded",

                "Your return to hostel has been recorded at "
                        + now
                        + ". Return status: "
                        + returnStatus,

                "INFO"
        );


        // =====================================================
        // NOTIFY PARENT
        // =====================================================

        notificationService.notifyParent(
                leaveRequest.getStudent(),

                "Student Return Alert",

                leaveRequest.getStudent()
                        .getUser()
                        .getFullName()
                        + " has returned to the hostel at "
                        + now
                        + ". Return status: "
                        + returnStatus
        );


        return savedRecord;
    }


    // =========================================================
    // GET RECORD BY LEAVE
    // =========================================================

    public GateRecord getRecordByLeaveRequest(
            LeaveRequest leaveRequest) {

        return gateRecordRepository
                .findByLeaveRequest(leaveRequest)
                .orElse(null);
    }


    // =========================================================
    // GET ALL RECORDS
    // =========================================================

    public List<GateRecord> getAllRecords() {

        return gateRecordRepository.findAll();

    }


    // =========================================================
    // STUDENTS CURRENTLY OUTSIDE
    // =========================================================

    public long getStudentsCurrentlyOutside() {

        return gateRecordRepository
                .countStudentsCurrentlyOutside();

    }


    // =========================================================
    // TODAY'S EXITS
    // =========================================================

    public long getTodayExitsCount() {

        return gateRecordRepository
                .countTodayExits();

    }


    // =========================================================
    // TODAY'S RETURNS
    // =========================================================

    public long getTodayReturnsCount() {

        return gateRecordRepository
                .countTodayReturns();

    }


    // =========================================================
    // TODAY'S EXIT RECORDS
    // =========================================================

    public List<GateRecord> getTodayExits() {

        LocalDateTime startOfDay =
                LocalDateTime.of(
                        LocalDate.now(),
                        LocalTime.MIN
                );

        return gateRecordRepository
                .findTodayExits(startOfDay);

    }


    // =========================================================
    // TODAY'S RETURN RECORDS
    // =========================================================

    public List<GateRecord> getTodayReturns() {

        LocalDateTime startOfDay =
                LocalDateTime.of(
                        LocalDate.now(),
                        LocalTime.MIN
                );

        return gateRecordRepository
                .findTodayReturns(startOfDay);

    }
}