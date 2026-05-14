package com.hospital.model;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Prescription {
    private Long id;
    private Long appointmentId;
    private Long doctorId;
    private Long patientId;
    private String notes;
    private LocalDateTime createdAt;
}
