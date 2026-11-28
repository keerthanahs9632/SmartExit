package com.smartexit.repository;

import com.smartexit.entity.GateRecord;
import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface GateRecordRepository extends JpaRepository<GateRecord, Long> {

    Optional<GateRecord> findByLeaveRequest(LeaveRequest leaveRequest);

    List<GateRecord> findByStudent(Student student);

    List<GateRecord> findByStatus(String status);

    // ============================================================
    // DELETE GATE RECORDS OF A LEAVE REQUEST
    // ============================================================

    void deleteByLeaveRequest(LeaveRequest leaveRequest);

    @Query("SELECT COUNT(gr) FROM GateRecord gr WHERE gr.status = 'EXITED' AND gr.returnTime IS NULL")
    long countStudentsCurrentlyOutside();

    @Query("SELECT COUNT(gr) FROM GateRecord gr WHERE DATE(gr.exitTime) = CURRENT_DATE")
    long countTodayExits();

    @Query("SELECT COUNT(gr) FROM GateRecord gr WHERE DATE(gr.returnTime) = CURRENT_DATE")
    long countTodayReturns();

    @Query("SELECT gr FROM GateRecord gr WHERE gr.exitTime >= :startTime ORDER BY gr.exitTime DESC")
    List<GateRecord> findTodayExits(@Param("startTime") LocalDateTime startTime);

    @Query("SELECT gr FROM GateRecord gr WHERE gr.returnTime >= :startTime ORDER BY gr.returnTime DESC")
    List<GateRecord> findTodayReturns(@Param("startTime") LocalDateTime startTime);
}