package com.hospital.service;

import com.hospital.model.User;
import com.hospital.repository.UserRepository;
import com.hospital.dto.UserDto.*;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Random;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final SmsService smsService;
    private final EmailService emailService;

    public UserService(UserRepository userRepository, SmsService smsService, EmailService emailService) {
        this.userRepository = userRepository;
        this.smsService = smsService;
        this.emailService = emailService;
    }

    public void registerUser(RegisterRequest request) {
        if(userRepository.findByEmail(request.getEmail()).isPresent()) {
           throw new IllegalArgumentException("Email already exists");
        }
        if(userRepository.findByMobileNumber(request.getMobileNumber()).isPresent()) {
            throw new IllegalArgumentException("Mobile number already exists");
        }
        
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword()); // In production, hash this!
        user.setRole(request.getRole() != null ? request.getRole().trim().toUpperCase() : null);
        user.setMobileNumber(request.getMobileNumber());
        
        userRepository.save(user);
        
        String welcomeMessage = "Welcome to Hospital Management System, " + user.getName() + "!";
        smsService.sendSms(user.getMobileNumber(), welcomeMessage);
        emailService.sendHtmlEmail(user.getEmail(), "Welcome to HMS", EmailTemplates.welcomeEmail(user.getName()));
    }

    public void generatePasswordResetOtp(ForgotPasswordRequest request) {
        User user = userRepository.findByMobileNumber(request.getMobileNumber())
                .orElseThrow(() -> new IllegalArgumentException("Mobile number not found"));
        
        String otp = String.format("%06d", new Random().nextInt(999999));
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(10);
        
        userRepository.updateOtp(user.getId(), otp, expiry);
        
        String otpMessage = "Your password reset OTP is: " + otp + ". It is valid for 10 minutes.";
        smsService.sendSms(user.getMobileNumber(), otpMessage);
        emailService.sendHtmlEmail(user.getEmail(), "Password Reset OTP", EmailTemplates.passwordResetOtpEmail(otp));
    }

    public void verifyOtpAndResetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByMobileNumber(request.getMobileNumber())
                .orElseThrow(() -> new IllegalArgumentException("Mobile number not found"));
                
        if (user.getOtp() == null || !user.getOtp().equals(request.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP");
        }
        if (user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("OTP has expired");
        }
        
        userRepository.updatePassword(user.getId(), request.getNewPassword());
        String successMessage = "Your password has been successfully reset.";
        smsService.sendSms(user.getMobileNumber(), successMessage);
        emailService.sendHtmlEmail(user.getEmail(), "Password Reset Successful", EmailTemplates.passwordResetSuccessEmail());
    }
}
