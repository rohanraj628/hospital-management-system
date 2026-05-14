package com.hospital.service;
import com.hospital.model.TimetableSlot;
import com.hospital.repository.TimetableRepository;
import com.hospital.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class TimetableService {
    private final TimetableRepository timetableRepository;
    private final SmsService smsService;
    private final EmailService emailService;
    private final UserRepository userRepository;

    public TimetableService(TimetableRepository timetableRepository, SmsService smsService, EmailService emailService, UserRepository userRepository) {
        this.timetableRepository = timetableRepository;
        this.smsService = smsService;
        this.emailService = emailService;
        this.userRepository = userRepository;
    }

    public List<TimetableSlot> getAvailableSlots(Long doctorId, LocalDate from, LocalDate to) {
        return timetableRepository.findAvailableSlotsByDoctorId(doctorId, from, to);
    }

    public void addSlot(TimetableSlot slot) {
        if (slot.getDoctorId() == null) throw new IllegalArgumentException("doctorId is required");
        if (slot.getSlotDate() == null) throw new IllegalArgumentException("slotDate is required");
        if (slot.getStartTime() == null || slot.getEndTime() == null) throw new IllegalArgumentException("startTime and endTime are required");
        if (!slot.getEndTime().isAfter(slot.getStartTime())) throw new IllegalArgumentException("endTime must be after startTime");
        if (slot.getSlotDate().isBefore(LocalDate.now())) throw new IllegalArgumentException("slotDate cannot be in the past");

        var doctor = userRepository.findById(slot.getDoctorId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only doctors can have timetable slots");
        }

        if (timetableRepository.hasOverlap(slot.getDoctorId(), slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(), null)) {
            throw new IllegalArgumentException("Slot time overlaps with an existing slot.");
        }

        timetableRepository.save(slot);
        
        String msg = "Dr. " + doctor.getName() + ", a new timetable slot has been allocated to you for " + slot.getSlotDate() + " at " + slot.getStartTime() + ".";
        if (doctor.getMobileNumber() != null) smsService.sendSms(doctor.getMobileNumber(), msg);
        if (doctor.getEmail() != null) {
            emailService.sendHtmlEmail(
                    doctor.getEmail(),
                    "Timetable Allocation",
                    EmailTemplates.timetableAllocationEmail(
                            doctor.getName(),
                            String.valueOf(slot.getSlotDate()),
                            String.valueOf(slot.getStartTime())
                    )
            );
        }
    }

    public void updateSlot(Long slotId, TimetableSlot slot) {
        if (slot.getDoctorId() == null) throw new IllegalArgumentException("doctorId is required");
        if (slot.getSlotDate() == null) throw new IllegalArgumentException("slotDate is required");
        if (slot.getStartTime() == null || slot.getEndTime() == null) throw new IllegalArgumentException("startTime and endTime are required");
        if (!slot.getEndTime().isAfter(slot.getStartTime())) throw new IllegalArgumentException("endTime must be after startTime");
        if (slot.getSlotDate().isBefore(LocalDate.now())) throw new IllegalArgumentException("slotDate cannot be in the past");

        TimetableSlot existing = timetableRepository.findById(slotId).orElseThrow(() -> new IllegalArgumentException("Slot not found"));
        if (!existing.getDoctorId().equals(slot.getDoctorId())) {
            throw new IllegalArgumentException("You can only update your own slots");
        }
        if (existing.getIsBooked()) {
            throw new IllegalArgumentException("Cannot update a slot that is already booked");
        }

        if (timetableRepository.hasOverlap(slot.getDoctorId(), slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(), slotId)) {
            throw new IllegalArgumentException("Slot time overlaps with an existing slot.");
        }

        slot.setId(slotId);
        timetableRepository.update(slot);
    }

    public void deleteSlot(Long slotId, Long doctorId) {
        TimetableSlot existing = timetableRepository.findById(slotId).orElseThrow(() -> new IllegalArgumentException("Slot not found"));
        if (!existing.getDoctorId().equals(doctorId)) {
            throw new IllegalArgumentException("You can only delete your own slots");
        }
        if (existing.getIsBooked()) {
            throw new IllegalArgumentException("Cannot delete a slot that is already booked");
        }
        timetableRepository.delete(slotId, doctorId);
    }
}
