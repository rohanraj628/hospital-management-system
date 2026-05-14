package com.hospital.repository;

import com.hospital.dto.FollowupDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class FollowupRepository {
    private final JdbcTemplate jdbcTemplate;

    public FollowupRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<FollowupDto> rowMapper = (rs, rowNum) -> {
        FollowupDto f = new FollowupDto();
        f.setId(rs.getLong("id"));
        f.setAppointmentId(rs.getLong("appointment_id"));
        f.setDoctorId(rs.getLong("doctor_id"));
        f.setDoctorName(rs.getString("doctor_name"));
        f.setPatientId(rs.getLong("patient_id"));
        f.setPatientName(rs.getString("patient_name"));
        f.setDaysAfter(rs.getInt("days_after"));
        if (rs.getDate("due_date") != null) f.setDueDate(rs.getDate("due_date").toLocalDate());
        f.setStatus(rs.getString("status"));
        if (rs.getTimestamp("created_at") != null) f.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        return f;
    };

    public Long create(Long appointmentId, Long doctorId, Long patientId, int daysAfter, LocalDate dueDate) {
        jdbcTemplate.update(
                "INSERT INTO followups (appointment_id, doctor_id, patient_id, days_after, due_date, status) VALUES (?, ?, ?, ?, ?, 'SCHEDULED')",
                appointmentId, doctorId, patientId, daysAfter, dueDate
        );
        // read back newest
        return jdbcTemplate.queryForObject(
                "SELECT id FROM followups WHERE appointment_id = ? ORDER BY created_at DESC LIMIT 1",
                Long.class,
                appointmentId
        );
    }

    public List<FollowupDto> findByPatientId(Long patientId) {
        String sql = """
                SELECT f.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM followups f
                JOIN users d ON d.id = f.doctor_id
                JOIN users p ON p.id = f.patient_id
                WHERE f.patient_id = ?
                ORDER BY f.due_date ASC
                """;
        return jdbcTemplate.query(sql, rowMapper, patientId);
    }

    public List<FollowupDto> findByDoctorId(Long doctorId) {
        String sql = """
                SELECT f.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM followups f
                JOIN users d ON d.id = f.doctor_id
                JOIN users p ON p.id = f.patient_id
                WHERE f.doctor_id = ?
                ORDER BY f.due_date ASC
                """;
        return jdbcTemplate.query(sql, rowMapper, doctorId);
    }

    /**
     * Finds all SCHEDULED follow-ups whose due_date is between today and daysAhead days from now.
     */
    public List<FollowupDto> findDueSoon(LocalDate from, LocalDate to) {
        String sql = """
                SELECT f.*,
                       d.name AS doctor_name,
                       p.name AS patient_name
                FROM followups f
                JOIN users d ON d.id = f.doctor_id
                JOIN users p ON p.id = f.patient_id
                WHERE f.status = 'SCHEDULED'
                  AND f.due_date >= ?
                  AND f.due_date <= ?
                ORDER BY f.due_date ASC
                """;
        return jdbcTemplate.query(sql, rowMapper, from, to);
    }
}

