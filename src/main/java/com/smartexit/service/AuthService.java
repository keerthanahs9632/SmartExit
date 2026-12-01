package com.smartexit.service;

import com.smartexit.dto.LoginRequest;
import com.smartexit.dto.LoginResponse;
import com.smartexit.entity.User;
import com.smartexit.repository.UserRepository;
import com.smartexit.security.CustomUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.base-url}")
    private String appBaseUrl;

    private final SecurityContextRepository securityContextRepository =
            new HttpSessionSecurityContextRepository();


    // ============================================================
    // LOGIN
    // ============================================================

    public LoginResponse login(
            LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getUsernameOrEmail(),
                    request.getPassword()
                )
            );

            // Create a new SecurityContext
            SecurityContext securityContext =
                    SecurityContextHolder.createEmptyContext();

            // Put authenticated user into the context
            securityContext.setAuthentication(authentication);

            // Set it for the current request
            SecurityContextHolder.setContext(securityContext);

            // IMPORTANT:
            // Save the SecurityContext into the HTTP session
            securityContextRepository.saveContext(
                    securityContext,
                    httpRequest,
                    httpResponse
            );

            CustomUserDetails userDetails =
                    (CustomUserDetails) authentication.getPrincipal();

            User user = userDetails.getUser();

            return new LoginResponse(
                    true,
                    "Login successful",
                    user.getRole(),
                    user.getId(),
                    user.getFullName()
            );

        } catch (Exception e) {

            SecurityContextHolder.clearContext();

            return new LoginResponse(
                    false,
                    "Invalid username or password",
                    null,
                    null,
                    null
            );
        }
    }


    // ============================================================
    // SEND PASSWORD RESET EMAIL
    // ============================================================

    public boolean sendPasswordResetEmail(String email) {

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return false;
        }

        // Generate secure reset token
        String resetToken = UUID.randomUUID().toString();

        // Token valid for 15 minutes
        LocalDateTime expiryTime =
                LocalDateTime.now().plusMinutes(15);

        // Save token and expiry in database
        user.setResetToken(resetToken);
        user.setResetTokenExpiry(expiryTime);

        userRepository.save(user);

        // Reset page URL
        String resetLink =
                appBaseUrl + "/reset-password.html?token=" + resetToken;

        // Create email
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(user.getEmail());

        // Resend sender
        message.setFrom("onboarding@resend.dev");

        message.setSubject("SmartExit - Password Reset");

        message.setText(
                "Hello " + user.getFullName() + ",\n\n"
                + "We received a request to reset your SmartExit password.\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link is valid for 15 minutes.\n\n"
                + "If you did not request a password reset, please ignore this email.\n\n"
                + "Regards,\n"
                + "SmartExit Team"
        );

        // Send email
        mailSender.send(message);

        return true;
    }


    // ============================================================
    // CHECK RESET TOKEN
    // ============================================================

    public boolean isResetTokenValid(String resetToken) {

        if (resetToken == null || resetToken.isBlank()) {
            return false;
        }

        User user =
                userRepository.findByResetToken(resetToken)
                        .orElse(null);

        if (user == null) {
            return false;
        }

        if (user.getResetTokenExpiry() == null) {
            return false;
        }

        // Check whether token has expired
        if (LocalDateTime.now().isAfter(user.getResetTokenExpiry())) {

            // Clear expired token
            user.setResetToken(null);
            user.setResetTokenExpiry(null);

            userRepository.save(user);

            return false;
        }

        return true;
    }


    // ============================================================
    // RESET PASSWORD USING TOKEN
    // ============================================================

    public boolean resetPassword(
            String resetToken,
            String newPassword) {

        if (resetToken == null || resetToken.isBlank()) {
            return false;
        }

        User user =
                userRepository.findByResetToken(resetToken)
                        .orElse(null);

        if (user == null) {
            return false;
        }

        // Check token expiry
        if (user.getResetTokenExpiry() == null
                || LocalDateTime.now().isAfter(
                        user.getResetTokenExpiry())) {

            // Clear expired token
            user.setResetToken(null);
            user.setResetTokenExpiry(null);

            userRepository.save(user);

            return false;
        }

        // Encode the new password using BCrypt
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        // Token can be used only once
        user.setResetToken(null);
        user.setResetTokenExpiry(null);

        userRepository.save(user);

        return true;
    }


    // ============================================================
    // CURRENT USER
    // ============================================================

    public User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null
                && authentication.getPrincipal() instanceof CustomUserDetails) {

            CustomUserDetails userDetails =
                    (CustomUserDetails) authentication.getPrincipal();

            return userDetails.getUser();
        }

        return null;
    }
}