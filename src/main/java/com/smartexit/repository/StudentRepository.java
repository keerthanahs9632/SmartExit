package com.smartexit.repository;

import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    // Used by StudentService
    Optional<Student> findByUser(User user);

    // Used by UserService when deleting a user
    Optional<Student> findByUserId(Long userId);

    // Used when creating a student
    boolean existsByUsn(String usn);
}