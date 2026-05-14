package com.hospital.repository;
import com.hospital.model.TimetableSlot;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class TimetableRepository {
    private final JdbcTemplate jdbcTemplate;

    public TimetableRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<TimetableSlot> slotRowMapper = (rs, rowNum) -> {
        TimetableSlot slot = new TimetableSlot();
        slot.setId(rs.getLong("id"));
        slot.setDoctorId(rs.getLong("doctor_id"));
        if(rs.getDate("slot_date") != null) slot.setSlotDate(rs.getDate("slot_date").toLocalDate());
        if(rs.getTime("start_time") != null) slot.setStartTime(rs.getTime("start_time").toLocalTime());
        if(rs.getTime("end_time") != null) slot.setEndTime(rs.getTime("end_time").toLocalTime());
        slot.setIsBooked(rs.getBoolean("is_booked"));
        return slot;
    };

    public List<TimetableSlot> findAvailableSlotsByDoctorId(Long doctorId, LocalDate from, LocalDate to) {
        String sql = "SELECT * FROM timetable_slots WHERE doctor_id = ? AND slot_date >= ? AND slot_date <= ? AND is_booked = false";
        return jdbcTemplate.query(sql, slotRowMapper, doctorId, from, to);
    }

    public Optional<TimetableSlot> findById(Long id) {
        String sql = "SELECT * FROM timetable_slots WHERE id = ?";
        return jdbcTemplate.query(sql, slotRowMapper, id).stream().findFirst();
    }

    public void updateBookingStatus(Long id, boolean status) {
        String sql = "UPDATE timetable_slots SET is_booked = ? WHERE id = ?";
        jdbcTemplate.update(sql, status, id);
    }

    public void save(TimetableSlot slot) {
        String sql = "INSERT INTO timetable_slots (doctor_id, slot_date, start_time, end_time, is_booked) VALUES (?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql, slot.getDoctorId(), slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(), slot.getIsBooked() != null ? slot.getIsBooked() : false);
    }

    public void update(TimetableSlot slot) {
        String sql = "UPDATE timetable_slots SET slot_date = ?, start_time = ?, end_time = ? WHERE id = ? AND doctor_id = ?";
        jdbcTemplate.update(sql, slot.getSlotDate(), slot.getStartTime(), slot.getEndTime(), slot.getId(), slot.getDoctorId());
    }

    public void delete(Long id, Long doctorId) {
        String sql = "DELETE FROM timetable_slots WHERE id = ? AND doctor_id = ?";
        jdbcTemplate.update(sql, id, doctorId);
    }

    public boolean hasOverlap(Long doctorId, LocalDate date, java.time.LocalTime startTime, java.time.LocalTime endTime, Long excludeSlotId) {
        String sql = "SELECT COUNT(*) FROM timetable_slots WHERE doctor_id = ? AND slot_date = ? " +
                     "AND start_time < ? AND end_time > ? ";
        if (excludeSlotId != null) {
            sql += "AND id != ?";
            Integer count = jdbcTemplate.queryForObject(sql, Integer.class, doctorId, date, endTime, startTime, excludeSlotId);
            return count != null && count > 0;
        } else {
            Integer count = jdbcTemplate.queryForObject(sql, Integer.class, doctorId, date, endTime, startTime);
            return count != null && count > 0;
        }
    }
}
