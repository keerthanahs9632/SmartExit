package com.smartexit.service;

import com.smartexit.entity.Student;
import com.smartexit.entity.User;
import com.smartexit.repository.NotificationRepository;
import com.smartexit.repository.StudentRepository;
import com.smartexit.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User createUser(User user) {
        validatePhone(user.getPhone());

        if (user.getPassword() != null
                && !user.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }

        if (user.getAvailableToday() == null) {
            user.setAvailableToday(false);
        }

        user.setAvailabilityDate(null);

        return userRepository.save(user);
    }

    public User updateUser(Long id, User updatedUser) {
        validatePhone(updatedUser.getPhone());

        User existingUser = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        existingUser.setUsername(updatedUser.getUsername());
        existingUser.setEmail(updatedUser.getEmail());
        existingUser.setFullName(updatedUser.getFullName());
        existingUser.setRole(updatedUser.getRole());
        existingUser.setPhone(updatedUser.getPhone());
        existingUser.setHostelBlock(updatedUser.getHostelBlock());
        existingUser.setDepartment(updatedUser.getDepartment());

        if (updatedUser.getEnabled() != null) {
            existingUser.setEnabled(updatedUser.getEnabled());
        }

        if (updatedUser.getAvailableToday() != null) {
            existingUser.setAvailableToday(updatedUser.getAvailableToday());
        }

        if (updatedUser.getPassword() != null
                && !updatedUser.getPassword().isBlank()) {
            existingUser.setPassword(
                    passwordEncoder.encode(
                            updatedUser.getPassword()
                    )
            );
        }

        return userRepository.save(existingUser);
    }

    @Transactional
    public void deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Optional<Student> student =
                studentRepository.findByUserId(id);

        if (student.isPresent()) {

            // Delete gate records first,
            // then leave requests
            leaveService.deleteLeavesByStudent(student.get());

            // Delete the student
            studentRepository.delete(student.get());

            studentRepository.flush();
        }

        // Delete notifications belonging to this user
        // before deleting the user
        notificationRepository.deleteByUser(user);

        notificationRepository.flush();

        // Finally delete the user
        userRepository.delete(user);
    }

    public long getTotalUsersCount() {
        return userRepository.count();
    }

    public long getActiveUsersCount() {
        return userRepository.countByEnabledTrue();
    }

    private void validatePhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) {
            return;
        }

        phone = phone.trim();

        if (!phone.matches("^[0-9]{10}$")) {
            throw new IllegalArgumentException(
                    "Phone number must contain exactly 10 digits"
            );
        }
    }
}