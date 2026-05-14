package com.hospital.service;

import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.TestRepository;
import com.hospital.repository.FollowupRepository;
import com.hospital.repository.TimetableRepository;
import com.hospital.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class CareFlowService {
    private final AppointmentRepository appointmentRepository;
    private final TestRepository testRepository;
    private final FollowupRepository followupRepository;
    private final TimetableRepository timetableRepository;
    private final UserRepository userRepository;

    public CareFlowService(
            AppointmentRepository appointmentRepository,
            TestRepository testRepository,
            FollowupRepository followupRepository,
            TimetableRepository timetableRepository,
            UserRepository userRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.testRepository = testRepository;
        this.followupRepository = followupRepository;
        this.timetableRepository = timetableRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Long requireTest(Long doctorId, Long appointmentId, String notes) {
        var appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!doctorId.equals(appt.getDoctorId())) throw new IllegalArgumentException("Doctor is not assigned to this appointment");
        if (!"COMPLETED".equals(appt.getStatus())) throw new IllegalArgumentException("Tests can only be requested after appointment is attended (COMPLETED)");

        if (testRepository.findByAppointmentId(appointmentId).isPresent()) {
            throw new IllegalArgumentException("A test record already exists for this appointment");
        }
        return testRepository.createRequired(appointmentId, doctorId, appt.getPatientId(), notes);
    }

    @Transactional
    public void markTestCompleted(Long doctorId, Long appointmentId) {
        var appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!doctorId.equals(appt.getDoctorId())) throw new IllegalArgumentException("Doctor is not assigned to this appointment");

        var t = testRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("No test found for this appointment"));
        if (!"REQUIRED".equals(t.getStatus())) throw new IllegalArgumentException("Test is not in REQUIRED state");
        testRepository.markCompleted(appointmentId);
    }

    @Transactional
    public Long scheduleFollowup(Long doctorId, Long appointmentId, int daysAfter) {
        if (daysAfter != 15 && daysAfter != 30) {
            throw new IllegalArgumentException("daysAfter must be 15 or 30");
        }
        var appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!doctorId.equals(appt.getDoctorId())) throw new IllegalArgumentException("Doctor is not assigned to this appointment");
        if (!"COMPLETED".equals(appt.getStatus())) throw new IllegalArgumentException("Follow-up can only be scheduled after appointment is attended (COMPLETED)");
        if (appt.getSlotId() == null) throw new IllegalArgumentException("Appointment is not scheduled with a slot");

        var slot = timetableRepository.findById(appt.getSlotId())
                .orElseThrow(() -> new IllegalArgumentException("Slot not found for appointment"));
        LocalDate dueDate = slot.getSlotDate().plusDays(daysAfter);

        // Basic user checks
        var doctor = userRepository.findById(doctorId).orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) throw new IllegalArgumentException("Only doctors can schedule follow-ups");
        var patient = userRepository.findById(appt.getPatientId()).orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        if (patient.getRole() == null || !"PATIENT".equals(patient.getRole().trim().toUpperCase())) throw new IllegalArgumentException("Invalid patient");

        return followupRepository.create(appointmentId, doctorId, appt.getPatientId(), daysAfter, dueDate);
    }
}

