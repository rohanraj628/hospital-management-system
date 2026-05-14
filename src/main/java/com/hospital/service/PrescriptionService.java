package com.hospital.service;
import com.hospital.model.Prescription;
import com.hospital.repository.PrescriptionRepository;
import com.hospital.repository.UserRepository;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.MedicineRepository;
import com.hospital.repository.TestRepository;
import com.hospital.dto.PrescriptionRequest;
import com.hospital.dto.PrescriptionDetailsDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;

@Service
public class PrescriptionService {
    private final PrescriptionRepository prescriptionRepository;
    private final SmsService smsService;
    private final EmailService emailService;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicineRepository medicineRepository;
    private final TestRepository testRepository;

    public PrescriptionService(PrescriptionRepository prescriptionRepository, SmsService smsService, EmailService emailService, UserRepository userRepository, AppointmentRepository appointmentRepository, MedicineRepository medicineRepository, TestRepository testRepository) {
        this.prescriptionRepository = prescriptionRepository;
        this.smsService = smsService;
        this.emailService = emailService;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.medicineRepository = medicineRepository;
        this.testRepository = testRepository;
    }

    @Transactional
    public Long createPrescription(PrescriptionRequest request) {
        if (request.getAppointmentId() == null || request.getDoctorId() == null || request.getPatientId() == null) {
            throw new IllegalArgumentException("appointmentId, doctorId, and patientId are required");
        }
        if (request.getNotes() == null || request.getNotes().trim().isEmpty()) {
            throw new IllegalArgumentException("Doctor notes are required");
        }
        if (request.getMedicines() == null || request.getMedicines().isEmpty()) {
            throw new IllegalArgumentException("At least one medicine is required");
        }

        var doctor = userRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only doctors can create prescriptions");
        }

        var patient = userRepository.findById(request.getPatientId())
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        if (patient.getRole() == null || !"PATIENT".equals(patient.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Selected user is not a patient");
        }

        var appt = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        if (!request.getDoctorId().equals(appt.getDoctorId())) {
            throw new IllegalArgumentException("Doctor is not assigned to this appointment");
        }
        if (!request.getPatientId().equals(appt.getPatientId())) {
            throw new IllegalArgumentException("Patient does not match this appointment");
        }
        if (!"COMPLETED".equals(appt.getStatus())) {
            throw new IllegalArgumentException("Prescription can only be created after the appointment is attended (COMPLETED)");
        }

        // If a test was required, it must be completed before prescribing
        var testOpt = testRepository.findByAppointmentId(request.getAppointmentId());
        if (testOpt.isPresent() && !"COMPLETED".equals(testOpt.get().getStatus())) {
            throw new IllegalArgumentException("Test is required and must be completed before prescribing");
        }

        if (prescriptionRepository.existsByAppointmentId(request.getAppointmentId())) {
            throw new IllegalArgumentException("A prescription already exists for this appointment");
        }

        for (PrescriptionRequest.MedicineDosage md : request.getMedicines()) {
            if (md.getMedicineId() == null) throw new IllegalArgumentException("medicineId is required");
            if (md.getDosage() == null || md.getDosage().trim().isEmpty()) throw new IllegalArgumentException("dosage is required");
            if (md.getDurationDays() == null || md.getDurationDays() < 1) throw new IllegalArgumentException("durationDays must be at least 1");
            if (medicineRepository.findById(md.getMedicineId()).isEmpty()) {
                throw new IllegalArgumentException("Medicine not found: " + md.getMedicineId());
            }
        }

        Prescription p = new Prescription();
        p.setAppointmentId(request.getAppointmentId());
        p.setDoctorId(request.getDoctorId());
        p.setPatientId(request.getPatientId());
        p.setNotes(request.getNotes());
        
        Long id = prescriptionRepository.save(p);
        
        if (request.getMedicines() != null) {
            for(PrescriptionRequest.MedicineDosage md : request.getMedicines()) {
                prescriptionRepository.savePrescriptionMedicine(id, md);
            }
        }
        
        String msg = "Hello " + patient.getName() + ", a new prescription has been issued for you. Please check your patient portal.";
        if (patient.getMobileNumber() != null) smsService.sendSms(patient.getMobileNumber(), msg);
        if (patient.getEmail() != null) {
            emailService.sendHtmlEmail(
                    patient.getEmail(),
                    "New Prescription Issued",
                    EmailTemplates.prescriptionIssuedEmail(patient.getName())
            );
        }
        
        return id;
    }

    public List<PrescriptionDetailsDto> getPrescriptionsForPatient(Long patientId) {
        var patient = userRepository.findById(patientId)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));
        if (patient.getRole() == null || !"PATIENT".equals(patient.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only patients can view patient prescriptions");
        }
        List<Prescription> prescriptions = prescriptionRepository.findByPatientId(patientId);
        return hydratePrescriptionDetails(prescriptions);
    }

    public List<PrescriptionDetailsDto> getPrescriptionsForDoctor(Long doctorId) {
        var doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        if (doctor.getRole() == null || !"DOCTOR".equals(doctor.getRole().trim().toUpperCase())) {
            throw new IllegalArgumentException("Only doctors can view doctor prescriptions");
        }
        List<Prescription> prescriptions = prescriptionRepository.findByDoctorId(doctorId);
        return hydratePrescriptionDetails(prescriptions);
    }

    private List<PrescriptionDetailsDto> hydratePrescriptionDetails(List<Prescription> prescriptions) {
        List<PrescriptionDetailsDto> out = new ArrayList<>();
        for (Prescription p : prescriptions) {
            PrescriptionDetailsDto dto = new PrescriptionDetailsDto();
            dto.setId(p.getId());
            dto.setAppointmentId(p.getAppointmentId());
            dto.setDoctorId(p.getDoctorId());
            dto.setPatientId(p.getPatientId());
            dto.setNotes(p.getNotes());
            dto.setCreatedAt(p.getCreatedAt());
            dto.setDoctorName(userRepository.findById(p.getDoctorId()).map(u -> u.getName()).orElse(null));
            dto.setPatientName(userRepository.findById(p.getPatientId()).map(u -> u.getName()).orElse(null));

            var rows = prescriptionRepository.findPrescriptionMedicineRows(p.getId());
            List<PrescriptionDetailsDto.MedicineLine> meds = new ArrayList<>();
            for (var row : rows) {
                PrescriptionDetailsDto.MedicineLine line = new PrescriptionDetailsDto.MedicineLine();
                Object medId = row.containsKey("medicine_id") ? row.get("medicine_id") : row.get("MEDICINE_ID");
                if (medId instanceof Number n) line.setMedicineId(n.longValue());
                Object medName = row.containsKey("medicine_name") ? row.get("medicine_name") : row.get("MEDICINE_NAME");
                line.setMedicineName(medName != null ? String.valueOf(medName) : null);
                Object dosage = row.containsKey("dosage") ? row.get("dosage") : row.get("DOSAGE");
                line.setDosage(dosage != null ? String.valueOf(dosage) : null);
                Object dur = row.containsKey("duration_days") ? row.get("duration_days") : row.get("DURATION_DAYS");
                if (dur instanceof Number n) line.setDurationDays(n.intValue());
                meds.add(line);
            }
            dto.setMedicines(meds);
            out.add(dto);
        }
        return out;
    }
}
