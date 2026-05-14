package com.hospital.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class FollowupDto {
    private Long id;
    private Long appointmentId;
    private Long doctorId;
    private String doctorName;
    private Long patientId;
    private String patientName;
    private Integer daysAfter;
    private LocalDate dueDate;
    private String status; // SCHEDULED
    private LocalDateTime createdAt;
}

