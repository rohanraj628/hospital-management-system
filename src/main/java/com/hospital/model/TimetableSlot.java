package com.hospital.model;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class TimetableSlot {
    private Long id;
    private Long doctorId;
    private LocalDate slotDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private Boolean isBooked;
}
