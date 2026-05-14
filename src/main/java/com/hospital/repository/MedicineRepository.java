package com.hospital.repository;
import com.hospital.model.Medicine;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public class MedicineRepository {
    private final JdbcTemplate jdbcTemplate;

    public MedicineRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Medicine> medicineRowMapper = (rs, rowNum) -> {
        Medicine med = new Medicine();
        med.setId(rs.getLong("id"));
        med.setName(rs.getString("name"));
        med.setDescription(rs.getString("description"));
        med.setStock(rs.getInt("stock"));
        return med;
    };

    public List<Medicine> findAll() {
        return jdbcTemplate.query("SELECT * FROM medicines", medicineRowMapper);
    }

    public Optional<Medicine> findById(Long id) {
        return jdbcTemplate.query("SELECT * FROM medicines WHERE id = ?", medicineRowMapper, id)
                .stream()
                .findFirst();
    }

    public void save(Medicine medicine) {
        jdbcTemplate.update(
            "INSERT INTO medicines (name, description, stock) VALUES (?, ?, ?)",
            medicine.getName(),
            medicine.getDescription() != null ? medicine.getDescription() : "",
            medicine.getStock()       != null ? medicine.getStock()       : 0
        );
    }

    public int deleteMedicine(Long id) {
        return jdbcTemplate.update("DELETE FROM medicines WHERE id = ?", id);
    }
}
