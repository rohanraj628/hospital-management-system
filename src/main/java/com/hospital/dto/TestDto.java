package com.hospital.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TestDto {
    private Long id;
    private Long appointmentId;
    private Long doctorId;
    private String doctorName;
    private Long patientId;
    private String patientName;
    private String status; // REQUIRED | COMPLETED
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}

