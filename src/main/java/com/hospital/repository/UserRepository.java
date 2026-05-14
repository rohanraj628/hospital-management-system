package com.hospital.repository;
import com.hospital.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public class UserRepository {
    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<User> userRowMapper = (rs, rowNum) -> {
        User user = new User();
        user.setId(rs.getLong("id"));
        user.setName(rs.getString("name"));
        user.setEmail(rs.getString("email"));
        user.setPassword(rs.getString("password"));
        user.setRole(rs.getString("role"));
        user.setMobileNumber(rs.getString("mobile_number"));
        user.setOtp(rs.getString("otp"));
        java.sql.Timestamp ts = rs.getTimestamp("otp_expiry");
        if (ts != null) {
            user.setOtpExpiry(ts.toLocalDateTime());
        }
        return user;
    };

    public Optional<User> findByEmail(String email) {
        String sql = "SELECT * FROM users WHERE email = ?";
        return jdbcTemplate.query(sql, userRowMapper, email).stream().findFirst();
    }

    public Optional<User> findById(Long id) {
        String sql = "SELECT * FROM users WHERE id = ?";
        return jdbcTemplate.query(sql, userRowMapper, id).stream().findFirst();
    }

    public Optional<User> findByMobileNumber(String mobileNumber) {
        String sql = "SELECT * FROM users WHERE mobile_number = ?";
        return jdbcTemplate.query(sql, userRowMapper, mobileNumber).stream().findFirst();
    }

    public void save(User user) {
        String sql = "INSERT INTO users (name, email, password, role, mobile_number) VALUES (?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql, user.getName(), user.getEmail(), user.getPassword(), user.getRole(), user.getMobileNumber());
    }

    public void updateOtp(Long userId, String otp, java.time.LocalDateTime otpExpiry) {
        String sql = "UPDATE users SET otp = ?, otp_expiry = ? WHERE id = ?";
        jdbcTemplate.update(sql, otp, otpExpiry, userId);
    }

    public void updatePassword(Long userId, String newPassword) {
        String sql = "UPDATE users SET password = ?, otp = NULL, otp_expiry = NULL WHERE id = ?";
        jdbcTemplate.update(sql, newPassword, userId);
    }

    public java.util.List<User> findByRole(String role) {
        String sql = "SELECT * FROM users WHERE UPPER(role) = UPPER(?)";
        return jdbcTemplate.query(sql, userRowMapper, role);
    }

    public int updateUser(Long id, String name, String email, String mobileNumber) {
        String sql = "UPDATE users SET name = ?, email = ?, mobile_number = ? WHERE id = ?";
        return jdbcTemplate.update(sql, name, email, mobileNumber, id);
    }

    public int deleteUser(Long id) {
        String sql = "DELETE FROM users WHERE id = ?";
        return jdbcTemplate.update(sql, id);
    }
}
