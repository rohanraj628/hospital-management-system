package com.hospital.dto;
import lombok.Data;
import java.util.List;

@Data
public class PrescriptionRequest {
    private Long appointmentId;
    private Long doctorId;
    private Long patientId;
    private String notes;
    private List<MedicineDosage> medicines;

    @Data
    public static class MedicineDosage {
        private Long medicineId;
        private String dosage;
        private Integer durationDays;
    }
}
