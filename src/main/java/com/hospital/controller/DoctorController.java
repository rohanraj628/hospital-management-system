package com.hospital.controller;
import com.hospital.model.TimetableSlot;
import com.hospital.service.TimetableService;
import com.hospital.dto.PrescriptionRequest;
import com.hospital.dto.PrescriptionDetailsDto;
import com.hospital.service.PrescriptionService;
import com.hospital.repository.UserRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.service.AppointmentService;
import com.hospital.dto.AppointmentDetailsDto;
import com.hospital.dto.TestDto;
import com.hospital.dto.FollowupDto;
import com.hospital.repository.TestRepository;
import com.hospital.repository.FollowupRepository;
import com.hospital.service.CareFlowService;
import com.hospital.model.User;
import com.hospital.model.Appointment;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
@Tag(name = "Doctor Actions", description = "Endpoints for schedule and prescriptions")
public class DoctorController {
    private final TimetableService timetableService;
    private final PrescriptionService prescriptionService;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentService appointmentService;
    private final CareFlowService careFlowService;
    private final TestRepository testRepository;
    private final FollowupRepository followupRepository;

    public DoctorController(
            TimetableService timetableService,
            PrescriptionService prescriptionService,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository,
            AppointmentService appointmentService,
            CareFlowService careFlowService,
            TestRepository testRepository,
            FollowupRepository followupRepository
    ) {
        this.timetableService = timetableService;
        this.prescriptionService = prescriptionService;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentService = appointmentService;
        this.careFlowService = careFlowService;
        this.testRepository = testRepository;
        this.followupRepository = followupRepository;
    }

    @GetMapping("/{doctorId}/slots")
    @Operation(summary = "Get available doctor slots within a date range")
    public ResponseEntity<List<TimetableSlot>> getAvailableSlots(
            @PathVariable Long doctorId,
            @RequestParam String from,
            @RequestParam String to) {
        LocalDate fromDate = LocalDate.parse(from, DateTimeFormatter.ISO_DATE);
        LocalDate toDate = LocalDate.parse(to, DateTimeFormatter.ISO_DATE);
        return ResponseEntity.ok(timetableService.getAvailableSlots(doctorId, fromDate, toDate));
    }

    @PostMapping("/{doctorId}/slots")
    @Operation(summary = "Add a working slot for the doctor")
    public ResponseEntity<String> addSlot(@PathVariable Long doctorId, @RequestBody TimetableSlot slot) {
        slot.setDoctorId(doctorId);
        timetableService.addSlot(slot);
        return ResponseEntity.ok("Slot added successfully");
    }

    @PutMapping("/{doctorId}/slots/{slotId}")
    @Operation(summary = "Update a working slot for the doctor")
    public ResponseEntity<String> updateSlot(@PathVariable Long doctorId, @PathVariable Long slotId, @RequestBody TimetableSlot slot) {
        slot.setDoctorId(doctorId);
        timetableService.updateSlot(slotId, slot);
        return ResponseEntity.ok("Slot updated successfully");
    }

    @DeleteMapping("/{doctorId}/slots/{slotId}")
    @Operation(summary = "Delete a working slot for the doctor")
    public ResponseEntity<String> deleteSlot(@PathVariable Long doctorId, @PathVariable Long slotId) {
        timetableService.deleteSlot(slotId, doctorId);
        return ResponseEntity.ok("Slot deleted successfully");
    }

    @PostMapping("/{doctorId}/prescriptions")
    @Operation(summary = "Write a prescription for a patient")
    public ResponseEntity<?> createPrescription(@PathVariable Long doctorId, @RequestBody PrescriptionRequest request) {
        request.setDoctorId(doctorId);
        Long id = prescriptionService.createPrescription(request);
        return ResponseEntity.ok("Prescription created with ID: " + id);
    }

    @GetMapping
    @Operation(summary = "Get list of all doctors")
    public ResponseEntity<List<User>> getAllDoctors() {
        return ResponseEntity.ok(userRepository.findByRole("DOCTOR"));
    }

    @GetMapping("/{doctorId}/appointments")
    @Operation(summary = "Get all appointments for a doctor")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentRepository.findByDoctorId(doctorId));
    }

    @GetMapping("/{doctorId}/appointments/details")
    @Operation(summary = "Get all appointments for a doctor with patient and slot details")
    public ResponseEntity<List<AppointmentDetailsDto>> getDoctorAppointmentDetails(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentRepository.findDetailsByDoctorId(doctorId));
    }

    @PostMapping("/{doctorId}/appointments/{appointmentId}/approve")
    @Operation(summary = "Approve an appointment request by assigning a slot")
    public ResponseEntity<?> approveAppointment(@PathVariable Long doctorId, @PathVariable Long appointmentId, @RequestBody Map<String, Long> body) {
        try {
            Long slotId = body.get("slotId");
            appointmentService.approveAppointment(doctorId, appointmentId, slotId);
            return ResponseEntity.ok("Appointment approved and scheduled");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{doctorId}/prescriptions")
    @Operation(summary = "List prescriptions written by a doctor (with medicines)")
    public ResponseEntity<?> doctorPrescriptions(@PathVariable Long doctorId) {
        try {
            List<PrescriptionDetailsDto> out = prescriptionService.getPrescriptionsForDoctor(doctorId);
            return ResponseEntity.ok(out);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{doctorId}/appointments/{appointmentId}/complete")
    @Operation(summary = "Mark an appointment as completed (attended)")
    public ResponseEntity<?> completeAppointment(@PathVariable Long doctorId, @PathVariable Long appointmentId) {
        var appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!doctorId.equals(appt.getDoctorId())) {
            return ResponseEntity.status(403).body("You can only complete your own appointments");
        }
        if (!"SCHEDULED".equals(appt.getStatus())) {
            return ResponseEntity.badRequest().body("Only SCHEDULED appointments can be completed");
        }
        appointmentRepository.updateStatus(appointmentId, "COMPLETED");
        return ResponseEntity.ok("Appointment marked as COMPLETED");
    }

    @PostMapping("/{doctorId}/appointments/{appointmentId}/tests/require")
    @Operation(summary = "Mark test as required for a completed appointment")
    public ResponseEntity<?> requireTest(@PathVariable Long doctorId, @PathVariable Long appointmentId, @RequestBody(required = false) Map<String, String> body) {
        try {
            String notes = body != null ? body.get("notes") : null;
            Long id = careFlowService.requireTest(doctorId, appointmentId, notes);
            return ResponseEntity.ok("Test marked as REQUIRED with ID: " + id);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{doctorId}/appointments/{appointmentId}/tests/complete")
    @Operation(summary = "Mark test as completed for an appointment")
    public ResponseEntity<?> completeTest(@PathVariable Long doctorId, @PathVariable Long appointmentId) {
        try {
            careFlowService.markTestCompleted(doctorId, appointmentId);
            return ResponseEntity.ok("Test marked as COMPLETED");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{doctorId}/tests")
    @Operation(summary = "List tests for a doctor")
    public ResponseEntity<List<TestDto>> doctorTests(@PathVariable Long doctorId) {
        return ResponseEntity.ok(testRepository.findByDoctorId(doctorId));
    }

    @PostMapping("/{doctorId}/appointments/{appointmentId}/followups")
    @Operation(summary = "Schedule a follow-up reminder in 15 or 30 days")
    public ResponseEntity<?> scheduleFollowup(@PathVariable Long doctorId, @PathVariable Long appointmentId, @RequestBody Map<String, Integer> body) {
        try {
            Integer daysAfter = body.get("daysAfter");
            Long id = careFlowService.scheduleFollowup(doctorId, appointmentId, daysAfter != null ? daysAfter : 0);
            return ResponseEntity.ok("Follow-up scheduled with ID: " + id);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{doctorId}/followups")
    @Operation(summary = "List follow-ups for a doctor")
    public ResponseEntity<List<FollowupDto>> doctorFollowups(@PathVariable Long doctorId) {
        return ResponseEntity.ok(followupRepository.findByDoctorId(doctorId));
    }
}
