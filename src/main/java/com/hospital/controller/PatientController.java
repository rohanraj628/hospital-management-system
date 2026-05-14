package com.hospital.controller;
import com.hospital.dto.AppointmentRequest;
import com.hospital.dto.AppointmentDetailsDto;
import com.hospital.dto.PrescriptionDetailsDto;
import com.hospital.dto.TestDto;
import com.hospital.dto.FollowupDto;
import com.hospital.model.Appointment;
import com.hospital.service.AppointmentService;
import com.hospital.service.PrescriptionService;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.TestRepository;
import com.hospital.repository.FollowupRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.hospital.model.User;
import com.hospital.repository.UserRepository;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@Tag(name = "Patient Actions", description = "Patient endpoints for booking appointments")
public class PatientController {
    private final AppointmentService appointmentService;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionService prescriptionService;
    private final TestRepository testRepository;
    private final FollowupRepository followupRepository;
    private final UserRepository userRepository;

    public PatientController(
            AppointmentService appointmentService,
            AppointmentRepository appointmentRepository,
            PrescriptionService prescriptionService,
            TestRepository testRepository,
            FollowupRepository followupRepository,
            UserRepository userRepository
    ) {
        this.appointmentService = appointmentService;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionService = prescriptionService;
        this.testRepository = testRepository;
        this.followupRepository = followupRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    @Operation(summary = "Get all registered patients (admin)")
    public ResponseEntity<List<User>> getAllPatients() {
        return ResponseEntity.ok(userRepository.findByRole("PATIENT"));
    }

    @PostMapping("/appointments/book")
    @Operation(summary = "Book an appointment within 30 days")
    public ResponseEntity<?> bookAppointment(@RequestBody AppointmentRequest request) {
        try {
            Long appointmentId = appointmentService.bookAppointment(request);
            return ResponseEntity.ok("Appointment booked successfully with ID: " + appointmentId);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/appointments/request")
    @Operation(summary = "Request an appointment (doctor approves slot/date)")
    public ResponseEntity<?> requestAppointment(@RequestBody Map<String, Long> body) {
        try {
            Long patientId = body.get("patientId");
            Long doctorId = body.get("doctorId");
            Long id = appointmentService.requestAppointment(patientId, doctorId);
            return ResponseEntity.ok("Appointment request created with ID: " + id);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{patientId}/appointments")
    @Operation(summary = "List patient appointments")
    public ResponseEntity<List<Appointment>> myAppointments(@PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentRepository.findByPatientId(patientId));
    }

    @GetMapping("/{patientId}/appointments/details")
    @Operation(summary = "List patient appointments with doctor and slot details")
    public ResponseEntity<List<AppointmentDetailsDto>> myAppointmentDetails(@PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentRepository.findDetailsByPatientId(patientId));
    }

    @GetMapping("/{patientId}/prescriptions")
    @Operation(summary = "List patient prescriptions (with medicines)")
    public ResponseEntity<?> myPrescriptions(@PathVariable Long patientId) {
        try {
            List<PrescriptionDetailsDto> out = prescriptionService.getPrescriptionsForPatient(patientId);
            return ResponseEntity.ok(out);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{patientId}/tests")
    @Operation(summary = "List tests for a patient")
    public ResponseEntity<List<TestDto>> myTests(@PathVariable Long patientId) {
        return ResponseEntity.ok(testRepository.findByPatientId(patientId));
    }

    @GetMapping("/{patientId}/followups")
    @Operation(summary = "List follow-ups for a patient")
    public ResponseEntity<List<FollowupDto>> myFollowups(@PathVariable Long patientId) {
        return ResponseEntity.ok(followupRepository.findByPatientId(patientId));
    }

    @DeleteMapping("/{patientId}/appointments/{appointmentId}")
    @Operation(summary = "Cancel a REQUESTED appointment (patient only)")
    public ResponseEntity<?> cancelAppointment(
            @PathVariable Long patientId,
            @PathVariable Long appointmentId) {
        try {
            int updated = appointmentRepository.cancelByPatient(appointmentId, patientId);
            if (updated == 0) {
                return ResponseEntity.badRequest()
                        .body("Cannot cancel: appointment not found, not yours, or already approved/completed.");
            }
            return ResponseEntity.ok("Appointment #" + appointmentId + " cancelled successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
