package com.smartexit.service;

import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.repository.StudentRepository;
import com.smartexit.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DataInitService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostConstruct
    public void initData() {
        // Check if data already exists
        if (userRepository.count() > 0) {
            System.out.println("Database already initialized");
            return;
        }

        System.out.println("Initializing database with test data...");

        // Create Admin
        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@smartexit.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setFullName("System Administrator");
        admin.setPhone("9876543210");
        admin.setRole("ADMIN");
        admin.setEnabled(true);
        userRepository.save(admin);

        // Create Warden
        User warden = new User();
        warden.setUsername("warden");
        warden.setEmail("warden@smartexit.com");
        warden.setPassword(passwordEncoder.encode("warden123"));
        warden.setFullName("Hostel Warden");
        warden.setPhone("9876543211");
        warden.setRole("WARDEN");
        warden.setEnabled(true);
        userRepository.save(warden);

        // Create HOD
        User hod = new User();
        hod.setUsername("hod");
        hod.setEmail("hod@smartexit.com");
        hod.setPassword(passwordEncoder.encode("hod123"));
        hod.setFullName("Head of Department");
        hod.setPhone("9876543212");
        hod.setRole("HOD");
        hod.setEnabled(true);
        userRepository.save(hod);

        // Create Security
        User security = new User();
        security.setUsername("security");
        security.setEmail("security@smartexit.com");
        security.setPassword(passwordEncoder.encode("security123"));
        security.setFullName("Security Guard");
        security.setPhone("9876543213");
        security.setRole("SECURITY");
        security.setEnabled(true);
        userRepository.save(security);

        // Create Sample Student 1
        User studentUser1 = new User();
        studentUser1.setUsername("student1");
        studentUser1.setEmail("student1@pes.edu");
        studentUser1.setPassword(passwordEncoder.encode("student123"));
        studentUser1.setFullName("Priya Sharma");
        studentUser1.setPhone("9876543214");
        studentUser1.setRole("STUDENT");
        studentUser1.setEnabled(true);
        userRepository.save(studentUser1);

        Student student1 = new Student();
        student1.setUser(studentUser1);
        student1.setUsn("1PE21CS001");
        student1.setDepartment("Computer Science");
        student1.setSemester("5");
        student1.setParentName("Mr. Rajesh Sharma");
        student1.setRelationship("Father");
        student1.setParentPhone("9876543215");
        student1.setParentEmail("rajesh.sharma@example.com");
        student1.setHostelBlock("A Block");
        student1.setRoomNumber("101");
        studentRepository.save(student1);

        // Create Sample Student 2
        User studentUser2 = new User();
        studentUser2.setUsername("student2");
        studentUser2.setEmail("student2@pes.edu");
        studentUser2.setPassword(passwordEncoder.encode("student123"));
        studentUser2.setFullName("Ananya Reddy");
        studentUser2.setPhone("9876543216");
        studentUser2.setRole("STUDENT");
        studentUser2.setEnabled(true);
        userRepository.save(studentUser2);

        Student student2 = new Student();
        student2.setUser(studentUser2);
        student2.setUsn("1PE21EC002");
        student2.setDepartment("Electronics");
        student2.setSemester("5");
        student2.setParentName("Mrs. Lakshmi Reddy");
        student2.setRelationship("Mother");
        student2.setParentPhone("9876543217");
        student2.setParentEmail("lakshmi.reddy@example.com");
        student2.setHostelBlock("A Block");
        student2.setRoomNumber("102");
        studentRepository.save(student2);

        System.out.println("===========================================");
        System.out.println("Database initialized with test accounts:");
        System.out.println("Admin    - username: admin    password: admin123");
        System.out.println("Warden   - username: warden   password: warden123");
        System.out.println("HOD      - username: hod      password: hod123");
        System.out.println("Security - username: security password: security123");
        System.out.println("Student1 - username: student1 password: student123");
        System.out.println("Student2 - username: student2 password: student123");
        System.out.println("===========================================");
    }
}
