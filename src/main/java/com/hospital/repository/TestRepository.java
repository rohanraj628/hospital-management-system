package com.hospital.repository;

import com.hospital.dto.TestDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class TestRepository {
    private final JdbcTemplate jdbcTemplate;

    public TestRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<TestDto> rowMapper = (rs, rowNum) -> {
        TestDto t = new TestDto();
        t.setId(rs.getLong("id"));
        t.setAppointmentId(rs.getLong("appointment_id"));
        t.setDoctorId(rs.getLong("doctor_id"));
        t.setDoctorName(rs.getString("doctor_name"));
        t.setPatientId(rs.getLong("patient_id"));
        t.setPatientName(rs.getString("patient_name"));
        t.setStatus(rs.getString("status"));
        t.setNotes(rs.getString("notes"));
        if (rs.getTimestamp("created_at") != null) t.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        if (rs.getTimestamp("completed_at") != null) t.setCompletedAt(rs.getTimestamp("completed_at").toLocalDateTime());
        return t;
    };

    public Optional<TestDto> findByAppointmentId(Long appointmentId) {
        String sql = """
                SELECT at.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM appointment_tests at
                JOIN users d ON d.id = at.doctor_id
                JOIN users p ON p.id = at.patient_id
                WHERE at.appointment_id = ?
                """;
        return jdbcTemplate.query(sql, rowMapper, appointmentId).stream().findFirst();
    }

    public Long createRequired(Long appointmentId, Long doctorId, Long patientId, String notes) {
        jdbcTemplate.update(
                "INSERT INTO appointment_tests (appointment_id, doctor_id, patient_id, status, notes) VALUES (?, ?, ?, 'REQUIRED', ?)",
                appointmentId, doctorId, patientId, notes
        );
        // H2 doesn't support RETURNING reliably in MySQL mode; read back
        return findByAppointmentId(appointmentId).map(TestDto::getId).orElseThrow();
    }

    public void markCompleted(Long appointmentId) {
        jdbcTemplate.update(
                "UPDATE appointment_tests SET status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP WHERE appointment_id = ?",
                appointmentId
        );
    }

    public List<TestDto> findByPatientId(Long patientId) {
        String sql = """
                SELECT at.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM appointment_tests at
                JOIN users d ON d.id = at.doctor_id
                JOIN users p ON p.id = at.patient_id
                WHERE at.patient_id = ?
                ORDER BY at.created_at DESC
                """;
        return jdbcTemplate.query(sql, rowMapper, patientId);
    }

    public List<TestDto> findByDoctorId(Long doctorId) {
        String sql = """
                SELECT at.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM appointment_tests at
                JOIN users d ON d.id = at.doctor_id
                JOIN users p ON p.id = at.patient_id
                WHERE at.doctor_id = ?
                ORDER BY at.created_at DESC
                """;
        return jdbcTemplate.query(sql, rowMapper, doctorId);
    }
}

