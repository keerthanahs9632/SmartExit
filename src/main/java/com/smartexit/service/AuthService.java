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
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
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

    // ============================================================
    // RESEND API KEY
    // ============================================================

    @Value("${resend.api-key}")
    private String resendApiKey;

    @Value("${app.base-url}")
    private String appBaseUrl;

    private final SecurityContextRepository securityContextRepository =
            new HttpSessionSecurityContextRepository();


    // ============================================================
    // PASSWORD RESET RESULT
    // ============================================================

    public enum PasswordResetResult {
        EMAIL_SENT,
        EMAIL_NOT_FOUND,
        EMAIL_SEND_FAILED
    }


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

    public PasswordResetResult sendPasswordResetEmail(String email) {

        // Find user by email
        User user = userRepository.findByEmail(email).orElse(null);

        // Email does not exist
        if (user == null) {
            return PasswordResetResult.EMAIL_NOT_FOUND;
        }

        // Generate secure reset token
        String resetToken = UUID.randomUUID().toString();

        // Token valid for 15 minutes
        LocalDateTime expiryTime =
                LocalDateTime.now().plusMinutes(15);

        // Reset page URL
        String resetLink =
                appBaseUrl + "/reset-password.html?token=" + resetToken;

        // Email subject
        String subject = "SmartExit - Password Reset";

        // Email content
        String emailText =
                "Hello " + user.getFullName() + ",\n\n"
                + "We received a request to reset your SmartExit password.\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link is valid for 15 minutes.\n\n"
                + "If you did not request a password reset, please ignore this email.\n\n"
                + "Regards,\n"
                + "SmartExit Team";

        try {

            // ====================================================
            // SEND EMAIL FIRST
            // ====================================================

            sendEmailUsingResend(
                    user.getEmail(),
                    subject,
                    emailText
            );

            // ====================================================
            // SAVE TOKEN ONLY AFTER EMAIL IS SUCCESSFULLY SENT
            // ====================================================

            user.setResetToken(resetToken);
            user.setResetTokenExpiry(expiryTime);

            userRepository.save(user);

            return PasswordResetResult.EMAIL_SENT;

        } catch (Exception e) {

            System.err.println(
                    "Password reset email could not be sent."
            );

            e.printStackTrace();

            // Make sure no unusable reset token remains
            user.setResetToken(null);
            user.setResetTokenExpiry(null);

            userRepository.save(user);

            return PasswordResetResult.EMAIL_SEND_FAILED;
        }
    }


    // ============================================================
    // SEND EMAIL USING RESEND HTTPS API
    // ============================================================

    private void sendEmailUsingResend(
            String recipientEmail,
            String subject,
            String emailText) {

        try {

            // Convert plain text email into HTML
            String htmlContent =
                    emailText
                            .replace("&", "&amp;")
                            .replace("<", "&lt;")
                            .replace(">", "&gt;")
                            .replace("\n", "<br>");

            // Create JSON request body
            String requestBody =
                    "{"
                    + "\"from\":\"onboarding@resend.dev\","
                    + "\"to\":[\"" + escapeJson(recipientEmail) + "\"],"
                    + "\"subject\":\"" + escapeJson(subject) + "\","
                    + "\"html\":\"" + escapeJson(htmlContent) + "\""
                    + "}";

            // Create HTTP client
            HttpClient client = HttpClient.newHttpClient();

            // Create HTTPS request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(
                            "https://api.resend.com/emails"
                    ))
                    .header(
                            "Authorization",
                            "Bearer " + resendApiKey
                    )
                    .header(
                            "Content-Type",
                            "application/json"
                    )
                    .POST(
                            HttpRequest.BodyPublishers.ofString(
                                    requestBody
                            )
                    )
                    .build();

            // Send request
            HttpResponse<String> response =
                    client.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

            // Check Resend response
            if (response.statusCode() < 200
                    || response.statusCode() >= 300) {

                System.err.println(
                        "Resend email failed. HTTP status: "
                        + response.statusCode()
                );

                System.err.println(
                        "Resend response: "
                        + response.body()
                );

                throw new RuntimeException(
                        "Resend email sending failed."
                );
            }

            System.out.println(
                    "Password reset email sent successfully to: "
                    + recipientEmail
            );

        } catch (Exception e) {

            System.err.println(
                    "Error while sending email through Resend:"
            );

            e.printStackTrace();

            throw new RuntimeException(
                    "Unable to send password reset email.",
                    e
            );
        }
    }


    // ============================================================
    // ESCAPE JSON SPECIAL CHARACTERS
    // ============================================================

    private String escapeJson(String value) {

        if (value == null) {
            return "";
        }

        return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r", "\\r")
                .replace("\n", "\\n")
                .replace("\t", "\\t");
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