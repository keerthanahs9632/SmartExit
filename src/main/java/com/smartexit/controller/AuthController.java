package com.smartexit.controller;

import com.smartexit.dto.ApiResponse;
import com.smartexit.dto.LoginRequest;
import com.smartexit.dto.LoginResponse;
import com.smartexit.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;


    // ============================================================
    // LOGIN
    // ============================================================

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        LoginResponse response = authService.login(
                request,
                httpRequest,
                httpResponse
        );

        return ResponseEntity.ok(response);
    }


    // ============================================================
    // FORGOT PASSWORD
    // ============================================================

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse> forgotPassword(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");

        if (email == null || email.trim().isEmpty()) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Please enter your email address"
                    )
            );
        }

        AuthService.PasswordResetResult result =
                authService.sendPasswordResetEmail(
                        email.trim()
                );

        // Email sent successfully
        if (result == AuthService.PasswordResetResult.EMAIL_SENT) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Password reset link has been sent to your email"
                    )
            );
        }

        // Email does not exist
        if (result == AuthService.PasswordResetResult.EMAIL_NOT_FOUND) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Email not found"
                    )
            );
        }

        // Email exists, but Resend failed
        return ResponseEntity.ok(
                new ApiResponse(
                        false,
                        "Unable to send password reset email. Please try again later."
                )
        );
    }


    // ============================================================
    // VERIFY RESET TOKEN
    // ============================================================

    @GetMapping("/verify-reset-token")
    public ResponseEntity<ApiResponse> verifyResetToken(
            @RequestParam String token) {

        boolean valid =
                authService.isResetTokenValid(token);

        if (valid) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Reset token is valid"
                    )
            );

        } else {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Reset link is invalid or expired"
                    )
            );
        }
    }


    // ============================================================
    // RESET PASSWORD
    // ============================================================

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse> resetPassword(
            @RequestBody Map<String, String> request) {

        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || token.trim().isEmpty()) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Invalid reset token"
                    )
            );
        }

        if (newPassword == null || newPassword.trim().isEmpty()) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Please enter a new password"
                    )
            );
        }

        boolean success =
                authService.resetPassword(
                        token,
                        newPassword
                );

        if (success) {

            return ResponseEntity.ok(
                    new ApiResponse(
                            true,
                            "Password reset successful"
                    )
            );

        } else {

            return ResponseEntity.ok(
                    new ApiResponse(
                            false,
                            "Reset link is invalid or expired"
                    )
            );
        }
    }


    // ============================================================
    // LOGOUT
    // ============================================================

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse> logout(
            HttpServletRequest request) {

        request.getSession().invalidate();

        return ResponseEntity.ok(
                new ApiResponse(
                        true,
                        "Logged out successfully"
                )
        );
    }
}