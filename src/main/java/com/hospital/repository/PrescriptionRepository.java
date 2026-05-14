package com.hospital.repository;
import com.hospital.model.Prescription;
import com.hospital.dto.PrescriptionRequest;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Map;
import java.sql.PreparedStatement;
import java.sql.Statement;

@Repository
public class PrescriptionRepository {
    private final JdbcTemplate jdbcTemplate;

    public PrescriptionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long save(Prescription prescription) {
        String sql = "INSERT INTO prescriptions (appointment_id, doctor_id, patient_id, notes) VALUES (?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, prescription.getAppointmentId());
            ps.setLong(2, prescription.getDoctorId());
            ps.setLong(3, prescription.getPatientId());
            ps.setString(4, prescription.getNotes());
            return ps;
        }, keyHolder);

        java.util.Map<String, Object> keys = keyHolder.getKeys();
        return keys != null && keys.get("id") != null ? ((Number) keys.get("id")).longValue() : null;
    }

    public void savePrescriptionMedicine(Long prescriptionId, PrescriptionRequest.MedicineDosage md) {
        String sql = "INSERT INTO prescription_medicines (prescription_id, medicine_id, dosage, duration_days) VALUES (?, ?, ?, ?)";
        jdbcTemplate.update(sql, prescriptionId, md.getMedicineId(), md.getDosage(), md.getDurationDays());
    }

    public boolean existsByAppointmentId(Long appointmentId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM prescriptions WHERE appointment_id = ?",
                Integer.class,
                appointmentId
        );
        return count != null && count > 0;
    }

    private final RowMapper<Prescription> prescriptionRowMapper = (rs, rowNum) -> {
        Prescription p = new Prescription();
        p.setId(rs.getLong("id"));
        p.setAppointmentId(rs.getLong("appointment_id"));
        p.setDoctorId(rs.getLong("doctor_id"));
        p.setPatientId(rs.getLong("patient_id"));
        p.setNotes(rs.getString("notes"));
        if (rs.getTimestamp("created_at") != null) {
            p.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        }
        return p;
    };

    public List<Prescription> findByPatientId(Long patientId) {
        return jdbcTemplate.query(
                "SELECT * FROM prescriptions WHERE patient_id = ? ORDER BY created_at DESC",
                prescriptionRowMapper,
                patientId
        );
    }

    public List<Prescription> findByDoctorId(Long doctorId) {
        return jdbcTemplate.query(
                "SELECT * FROM prescriptions WHERE doctor_id = ? ORDER BY created_at DESC",
                prescriptionRowMapper,
                doctorId
        );
    }

    public List<Map<String, Object>> findPrescriptionMedicineRows(Long prescriptionId) {
        String sql = """
                SELECT pm.medicine_id, m.name AS medicine_name, pm.dosage, pm.duration_days
                FROM prescription_medicines pm
                JOIN medicines m ON m.id = pm.medicine_id
                WHERE pm.prescription_id = ?
                ORDER BY m.name
                """;
        return jdbcTemplate.queryForList(sql, prescriptionId);
    }
}
