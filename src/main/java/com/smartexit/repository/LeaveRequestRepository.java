package com.smartexit.repository;

import com.smartexit.entity.LeaveRequest;
import com.smartexit.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByStudent(Student student);

    List<LeaveRequest> findByStudentOrderByCreatedAtDesc(Student student);

    List<LeaveRequest> findByStatus(String status);

    List<LeaveRequest> findByStatusOrderByCreatedAtDesc(String status);

    Optional<LeaveRequest> findByQrToken(String qrToken);

    // =========================================================
    // HOD / HOD ALTERNATE ASSIGNED LEAVES
    // =========================================================

    List<LeaveRequest> findByHodIdAndStatusOrderByCreatedAtDesc(
            Long hodId,
            String status
    );

    List<LeaveRequest> findByHodIdOrderByCreatedAtDesc(
            Long hodId
    );

    long countByStatus(String status);

    @Query("""
        SELECT COUNT(lr)
        FROM LeaveRequest lr
        WHERE lr.status IN ('WARDEN_APPROVED', 'PENDING_HOD')
    """)
    long countWardenApproved();

    @Query("""
        SELECT COUNT(lr)
        FROM LeaveRequest lr
        WHERE lr.status = 'HOD_APPROVED'
    """)
    long countHodApproved();

    @Query("""
        SELECT COUNT(lr)
        FROM LeaveRequest lr
        WHERE lr.status IN ('WARDEN_REJECTED', 'HOD_REJECTED')
    """)
    long countRejected();

    @Query("""
        SELECT lr
        FROM LeaveRequest lr
        WHERE lr.status IN ('WARDEN_APPROVED', 'PENDING_HOD')
        ORDER BY lr.createdAt DESC
    """)
    List<LeaveRequest> findWardenApprovedLeaves();

    // =========================================================
    // DELETE LEAVE REQUESTS OF A STUDENT
    // =========================================================

    void deleteByStudent(Student student);
}