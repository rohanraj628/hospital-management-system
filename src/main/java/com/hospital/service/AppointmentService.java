package com.hospital.service;
import com.hospital.model.Appointment;
import com.hospital.model.TimetableSlot;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.TimetableRepository;
import com.hospital.repository.UserRepository;
import com.hospital.dto.AppointmentRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class AppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final TimetableRepository timetableRepository;
    private final SmsService smsService;
    private final EmailService emailService;
    private final UserRepository userRepository;

    public AppointmentService(AppointmentRepository appointmentRepository, TimetableRepository timetableRepository, SmsService smsService, EmailService emailService, UserRepository userRepository) {
        this.appointmentRepository = appointmentRepository;
        this.timetableRepository = timetableRepository;
        this.smsService = smsService;
        this.emailService = emailService;
        this.userRepository = userRepository;
    }

    @Transactional
    public Long requestAppointment(Long patientId, Long doctorId) {
        if (patientId == null || doctorId == null) {
            throw new IllegalArgumentException("patientId and doctorId are required");
        }

        var patient = userRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        if (patient.getRole() == null || !"PATIENT".equals(patient.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only patients can request appointments");
        }

        var doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Selected user is not a doctor");
        }

        Long id = appointmentRepository.saveRequest(patientId, doctorId);

        String doctorMsg = "Dr. " + doctor.getName() + ", you have a new appointment request from " + patient.getName() + ". Please approve and assign a slot.";
        if (doctor.getMobileNumber() != null) smsService.sendSms(doctor.getMobileNumber(), doctorMsg);
        if (doctor.getEmail() != null) {
            emailService.sendHtmlEmail(
                    doctor.getEmail(),
                    "New Appointment Request",
                    EmailTemplates.appointmentScheduledDoctorEmail(
                            doctor.getName(),
                            patient.getName(),
                            "(pending approval)",
                            "(assign a slot)"
                    )
            );
        }

        return id;
    }

    @Transactional
    public void approveAppointment(Long doctorId, Long appointmentId, Long slotId) {
        if (doctorId == null || appointmentId == null || slotId == null) {
            throw new IllegalArgumentException("doctorId, appointmentId, and slotId are required");
        }

        var doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only doctors can approve appointments");
        }

        var appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!doctorId.equals(appt.getDoctorId())) {
            throw new IllegalArgumentException("You can only approve your own appointment requests");
        }
        if (!"REQUESTED".equals(appt.getStatus())) {
            throw new IllegalArgumentException("Only REQUESTED appointments can be approved");
        }

        TimetableSlot slot = timetableRepository.findById(slotId)
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));
        if (!doctorId.equals(slot.getDoctorId())) {
            throw new IllegalArgumentException("Selected slot does not belong to this doctor");
        }
        if (slot.getIsBooked()) {
            throw new IllegalArgumentException("Slot is already booked");
        }
        long daysBetween = ChronoUnit.DAYS.between(LocalDate.now(), slot.getSlotDate());
        if (daysBetween < 0 || daysBetween > 30) {
            throw new IllegalArgumentException("Appointments can only be approved within a 30-day window.");
        }

        // Update appointment and lock the slot
        appointmentRepository.approve(appointmentId, slotId);
        timetableRepository.updateBookingStatus(slotId, true);

        var patient = userRepository.findById(appt.getPatientId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));

        String patientMsg = "Hello " + patient.getName() + ", your appointment with " + doctor.getName() + " has been approved for " + slot.getSlotDate() + " at " + slot.getStartTime() + ".";
        if (patient.getMobileNumber() != null) smsService.sendSms(patient.getMobileNumber(), patientMsg);
        if (patient.getEmail() != null) {
            emailService.sendHtmlEmail(
                    patient.getEmail(),
                    "Appointment Approved",
                    EmailTemplates.appointmentConfirmedPatientEmail(
                            patient.getName(),
                            doctor.getName(),
                            String.valueOf(slot.getSlotDate()),
                            String.valueOf(slot.getStartTime())
                    )
            );
        }
    }

    @Transactional
    public Long bookAppointment(AppointmentRequest request) {
        if (request.getPatientId() == null || request.getDoctorId() == null || request.getSlotId() == null) {
            throw new IllegalArgumentException("patientId, doctorId, and slotId are required");
        }

        var patient = userRepository.findById(request.getPatientId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        if (patient.getRole() == null || !"PATIENT".equals(patient.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only patients can book appointments");
        }

        var doctor = userRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Selected user is not a doctor");
        }

        TimetableSlot slot = timetableRepository.findById(request.getSlotId())
                .orElseThrow(() -> new IllegalArgumentException("Slot not found"));

        if (!request.getDoctorId().equals(slot.getDoctorId())) {
            throw new IllegalArgumentException("Selected slot does not belong to the selected doctor");
        }

        if(slot.getIsBooked()) {
            throw new IllegalArgumentException("Slot is already booked");
        }

        long daysBetween = ChronoUnit.DAYS.between(LocalDate.now(), slot.getSlotDate());
        if(daysBetween < 0 || daysBetween > 30) {
            throw new IllegalArgumentException("Appointments can only be booked within a 30-day window.");
        }

        // Create appointment
        Appointment appointment = new Appointment();
        appointment.setPatientId(request.getPatientId());
        appointment.setDoctorId(request.getDoctorId());
        appointment.setSlotId(request.getSlotId());
        appointment.setStatus("SCHEDULED");
        
        Long appointmentId = appointmentRepository.save(appointment);

        // Mark slot as booked
        timetableRepository.updateBookingStatus(slot.getId(), true);

        String patientMsg = "Hello " + patient.getName() + ", your appointment with " + doctor.getName() + " on " + slot.getSlotDate() + " at " + slot.getStartTime() + " is confirmed.";
        if (patient.getMobileNumber() != null) smsService.sendSms(patient.getMobileNumber(), patientMsg);
        if (patient.getEmail() != null) {
            emailService.sendHtmlEmail(
                    patient.getEmail(),
                    "Appointment Confirmed",
                    EmailTemplates.appointmentConfirmedPatientEmail(
                            patient.getName(),
                            doctor.getName(),
                            String.valueOf(slot.getSlotDate()),
                            String.valueOf(slot.getStartTime())
                    )
            );
        }

        String doctorMsg = "Dr. " + doctor.getName() + ", you have a new appointment with " + patient.getName() + " on " + slot.getSlotDate() + " at " + slot.getStartTime() + ".";
        if (doctor.getMobileNumber() != null) smsService.sendSms(doctor.getMobileNumber(), doctorMsg);
        if (doctor.getEmail() != null) {
            emailService.sendHtmlEmail(
                    doctor.getEmail(),
                    "New Appointment Scheduled",
                    EmailTemplates.appointmentScheduledDoctorEmail(
                            doctor.getName(),
                            patient.getName(),
                            String.valueOf(slot.getSlotDate()),
                            String.valueOf(slot.getStartTime())
                    )
            );
        }

        return appointmentId;
    }
}
