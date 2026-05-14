package com.hospital.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class PrescriptionDetailsDto {
    private Long id;
    private Long appointmentId;
    private Long doctorId;
    private String doctorName;
    private Long patientId;
    private String patientName;
    private String notes;
    private LocalDateTime createdAt;
    private List<MedicineLine> medicines;

    @Data
    public static class MedicineLine {
        private Long medicineId;
        private String medicineName;
        private String dosage;
        private Integer durationDays;
    }
}

