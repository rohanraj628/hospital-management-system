package com.hospital.dto;
import lombok.Data;

public class UserDto {
    
    @Data
    public static class RegisterRequest {
        private String name;
        private String email;
        private String password;
        private String role; // DOCTOR or PATIENT
        private String mobileNumber;
    }

    @Data
    public static class ForgotPasswordRequest {
        private String mobileNumber;
    }

    @Data
    public static class ResetPasswordRequest {
        private String mobileNumber;
        private String otp;
        private String newPassword;
    }
}
