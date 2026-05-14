package com.hospital.model;
import lombok.Data;

@Data
public class User {
    private Long id;
    private String name;
    private String email;
    private String password;
    private String role;
    private String mobileNumber;
    private String otp;
    private java.time.LocalDateTime otpExpiry;
}
