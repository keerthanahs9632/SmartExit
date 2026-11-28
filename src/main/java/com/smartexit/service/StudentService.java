package com.smartexit.service;

import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.repository.StudentRepository;
import com.smartexit.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    private static final String UPLOAD_DIR = "uploads/students/";

    public Student createStudent(Student student) {
        return studentRepository.save(student);
    }

    public Student updateStudent(Long id, Student studentDetails) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        student.setUsn(studentDetails.getUsn());
        student.setDepartment(studentDetails.getDepartment());
        student.setSemester(studentDetails.getSemester());
        student.setParentName(studentDetails.getParentName());
        student.setRelationship(studentDetails.getRelationship());
        student.setParentPhone(studentDetails.getParentPhone());
        student.setParentEmail(studentDetails.getParentEmail());
        student.setHostelBlock(studentDetails.getHostelBlock());
        student.setRoomNumber(studentDetails.getRoomNumber());
        
        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    public Student getStudentByUserId(Long userId) {
        return studentRepository.findByUserId(userId).orElse(null);
    }

    public Student getStudentByUser(User user) {
        return studentRepository.findByUser(user).orElse(null);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public boolean existsByUsn(String usn) {
        return studentRepository.existsByUsn(usn);
    }

    public long getTotalStudentsCount() {
        return studentRepository.count();
    }

    public String uploadPhoto(Long studentId, MultipartFile file) throws IOException {
        Student student = getStudentById(studentId);
        if (student == null) {
            throw new RuntimeException("Student not found");
        }

        // Validate file
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files are allowed");
        }

        // Create upload directory if not exists
        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null ? 
                          originalFilename.substring(originalFilename.lastIndexOf(".")) : ".jpg";
        String filename = "student_" + studentId + "_" + UUID.randomUUID().toString() + extension;
        
        // Save file
        Path filePath = Paths.get(UPLOAD_DIR + filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Delete old photo if exists
        if (student.getPhotoPath() != null && !student.getPhotoPath().isEmpty()) {
            try {
                Files.deleteIfExists(Paths.get(student.getPhotoPath()));
            } catch (IOException e) {
                // Log but don't fail
            }
        }

        // Update student record
        student.setPhotoPath(UPLOAD_DIR + filename);
        studentRepository.save(student);

        return UPLOAD_DIR + filename;
    }
}
