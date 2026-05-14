package com.hospital.repository;
import com.hospital.dto.AppointmentDetailsDto;
import com.hospital.model.Appointment;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;

@Repository
public class AppointmentRepository {
    private final JdbcTemplate jdbcTemplate;

    public AppointmentRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Appointment> appointmentRowMapper = (rs, rowNum) -> {
        Appointment appt = new Appointment();
        appt.setId(rs.getLong("id"));
        appt.setPatientId(rs.getLong("patient_id"));
        appt.setDoctorId(rs.getLong("doctor_id"));
        Object slotObj = rs.getObject("slot_id");
        if (slotObj != null) appt.setSlotId(((Number) slotObj).longValue());
        appt.setStatus(rs.getString("status"));
        if(rs.getTimestamp("booking_time") != null) {
            appt.setBookingTime(rs.getTimestamp("booking_time").toLocalDateTime());
        }
        return appt;
    };

    public Long save(Appointment appointment) {
        String sql = "INSERT INTO appointments (patient_id, doctor_id, slot_id, status, approved_at) VALUES (?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, appointment.getPatientId());
            ps.setLong(2, appointment.getDoctorId());
            if (appointment.getSlotId() == null) ps.setObject(3, null);
            else ps.setLong(3, appointment.getSlotId());
            ps.setString(4, appointment.getStatus() != null ? appointment.getStatus() : "SCHEDULED");
            ps.setObject(5, null);
            return ps;
        }, keyHolder);

        java.util.Map<String, Object> keys = keyHolder.getKeys();
        return keys != null && keys.get("id") != null ? ((Number) keys.get("id")).longValue() : null;
    }

    public Long saveRequest(Long patientId, Long doctorId) {
        String sql = "INSERT INTO appointments (patient_id, doctor_id, slot_id, status) VALUES (?, ?, NULL, 'REQUESTED')";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, patientId);
            ps.setLong(2, doctorId);
            return ps;
        }, keyHolder);
        java.util.Map<String, Object> keys = keyHolder.getKeys();
        return keys != null && keys.get("id") != null ? ((Number) keys.get("id")).longValue() : null;
    }

    public Optional<Appointment> findById(Long appointmentId) {
        return jdbcTemplate.query("SELECT * FROM appointments WHERE id = ?", appointmentRowMapper, appointmentId)
                .stream()
                .findFirst();
    }

    public void updateStatus(Long appointmentId, String status) {
        jdbcTemplate.update("UPDATE appointments SET status = ? WHERE id = ?", status, appointmentId);
    }

    public void approve(Long appointmentId, Long slotId) {
        jdbcTemplate.update(
                "UPDATE appointments SET slot_id = ?, status = 'SCHEDULED', approved_at = CURRENT_TIMESTAMP WHERE id = ?",
                slotId,
                appointmentId
        );
    }

    public List<Appointment> findByPatientId(Long patientId) {
        return jdbcTemplate.query("SELECT * FROM appointments WHERE patient_id = ?", appointmentRowMapper, patientId);
    }

    public List<Appointment> findByDoctorId(Long doctorId) {
        return jdbcTemplate.query("SELECT * FROM appointments WHERE doctor_id = ?", appointmentRowMapper, doctorId);
    }

    public int cancelByPatient(Long appointmentId, Long patientId) {
        // Only allow cancellation of REQUESTED appointments (not yet scheduled/completed)
        return jdbcTemplate.update(
                "UPDATE appointments SET status = 'CANCELLED' WHERE id = ? AND patient_id = ? AND status = 'REQUESTED'",
                appointmentId, patientId
        );
    }

    private final RowMapper<AppointmentDetailsDto> detailsRowMapper = (rs, rowNum) -> {
        AppointmentDetailsDto d = new AppointmentDetailsDto();
        d.setId(rs.getLong("id"));
        d.setPatientId(rs.getLong("patient_id"));
        d.setPatientName(rs.getString("patient_name"));
        d.setDoctorId(rs.getLong("doctor_id"));
        d.setDoctorName(rs.getString("doctor_name"));
        d.setStatus(rs.getString("status"));
        if (rs.getTimestamp("booking_time") != null) d.setBookingTime(rs.getTimestamp("booking_time").toLocalDateTime());
        Object slotId = rs.getObject("slot_id");
        if (slotId != null) d.setSlotId(((Number) slotId).longValue());
        if (rs.getDate("slot_date") != null) d.setSlotDate(rs.getDate("slot_date").toLocalDate());
        if (rs.getTime("start_time") != null) d.setStartTime(rs.getTime("start_time").toLocalTime());
        if (rs.getTime("end_time") != null) d.setEndTime(rs.getTime("end_time").toLocalTime());
        if (rs.getTimestamp("approved_at") != null) d.setApprovedAt(rs.getTimestamp("approved_at").toLocalDateTime());
        return d;
    };

    public List<AppointmentDetailsDto> findDetailsByPatientId(Long patientId) {
        String sql = """
                SELECT a.*,
                       p.name AS patient_name,
                       d.name AS doctor_name,
                       s.slot_date,
                       s.start_time,
                       s.end_time
                FROM appointments a
                JOIN users p ON p.id = a.patient_id
                JOIN users d ON d.id = a.doctor_id
                LEFT JOIN timetable_slots s ON s.id = a.slot_id
                WHERE a.patient_id = ?
                ORDER BY a.booking_time DESC
                """;
        return jdbcTemplate.query(sql, detailsRowMapper, patientId);
    }

    public List<AppointmentDetailsDto> findDetailsByDoctorId(Long doctorId) {
        String sql = """
                SELECT a.*,
                       p.name AS patient_name,
                       d.name AS doctor_name,
                       s.slot_date,
                       s.start_time,
                       s.end_time
                FROM appointments a
                JOIN users p ON p.id = a.patient_id
                JOIN users d ON d.id = a.doctor_id
                LEFT JOIN timetable_slots s ON s.id = a.slot_id
                WHERE a.doctor_id = ?
                ORDER BY a.booking_time DESC
                """;
        return jdbcTemplate.query(sql, detailsRowMapper, doctorId);
    }
}
