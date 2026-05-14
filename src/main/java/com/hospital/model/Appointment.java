package com.hospital.model;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Appointment {
    private Long id;
    private Long patientId;
    private Long doctorId;
    private Long slotId;
    private String status;
    private LocalDateTime bookingTime;
}
