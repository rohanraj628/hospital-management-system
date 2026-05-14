package com.hospital.controller;
import com.hospital.dto.LoginRequest;
import com.hospital.dto.UserDto.*;
import com.hospital.model.User;
import com.hospital.repository.UserRepository;
import com.hospital.security.JwtUtil;
import com.hospital.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Login / Register / Password Reset")
public class AuthController {
    private final UserRepository userRepository;
    private final UserService userService;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository, UserService userService, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    @Operation(summary = "Login — returns user info + JWT token")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent() && userOpt.get().getPassword().equals(request.getPassword())) {
            User user = userOpt.get();
            String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
            return ResponseEntity.ok(Map.of(
                    "id",    user.getId(),
                    "name",  user.getName(),
                    "email", user.getEmail(),
                    "role",  user.getRole(),
                    "phone", user.getMobileNumber() != null ? user.getMobileNumber() : "",
                    "token", token
            ));
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    @PostMapping("/admin-login")
    @Operation(summary = "Admin login — validates hardcoded admin credentials and returns JWT")
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequest request) {
        final String ADMIN_EMAIL    = "admin@cityhospital.com";
        final String ADMIN_PASSWORD = "admin123";
        if (ADMIN_EMAIL.equals(request.getEmail()) && ADMIN_PASSWORD.equals(request.getPassword())) {
            String token = jwtUtil.generateToken(0L, ADMIN_EMAIL, "ADMIN");
            return ResponseEntity.ok(Map.of(
                    "id",    0,
                    "name",  "Administrator",
                    "email", ADMIN_EMAIL,
                    "role",  "ADMIN",
                    "token", token
            ));
        }
        return ResponseEntity.status(401).body("Invalid admin credentials");
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new user (Doctor or Patient)")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            userService.registerUser(request);
            return ResponseEntity.ok("User registered successfully. A welcome SMS has been sent.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Generate OTP for password reset and send via SMS")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            userService.generatePasswordResetOtp(request);
            return ResponseEntity.ok("OTP sent to mobile number.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Verify OTP and reset password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            userService.verifyOtpAndResetPassword(request);
            return ResponseEntity.ok("Password reset successfully.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
