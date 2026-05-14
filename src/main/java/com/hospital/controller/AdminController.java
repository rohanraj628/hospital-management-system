package com.hospital.controller;

import com.hospital.model.Medicine;
import com.hospital.model.User;
import com.hospital.repository.MedicineRepository;
import com.hospital.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@Tag(name = "Admin", description = "Admin CRUD for patients, doctors, and medicines")
public class AdminController {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    public AdminController(UserRepository userRepository, MedicineRepository medicineRepository) {
        this.userRepository    = userRepository;
        this.medicineRepository = medicineRepository;
    }

    /* ══════════════════════════════════════════════════════════
     *  PATIENT endpoints
     * ══════════════════════════════════════════════════════════ */

    @GetMapping("/patients")
    @Operation(summary = "List all patients")
    public ResponseEntity<List<User>> getAllPatients() {
        return ResponseEntity.ok(userRepository.findByRole("PATIENT"));
    }

    @PostMapping("/patients")
    @Operation(summary = "Create a new patient")
    public ResponseEntity<?> createPatient(@RequestBody Map<String, String> body) {
        return createUser(body, "PATIENT");
    }

    @PutMapping("/patients/{id}")
    @Operation(summary = "Update a patient")
    public ResponseEntity<?> updatePatient(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return updateUser(id, body);
    }

    @DeleteMapping("/patients/{id}")
    @Operation(summary = "Delete a patient")
    public ResponseEntity<?> deletePatient(@PathVariable Long id) {
        return deleteUser(id);
    }

    /* ══════════════════════════════════════════════════════════
     *  DOCTOR endpoints
     * ══════════════════════════════════════════════════════════ */

    @GetMapping("/doctors")
    @Operation(summary = "List all doctors")
    public ResponseEntity<List<User>> getAllDoctors() {
        return ResponseEntity.ok(userRepository.findByRole("DOCTOR"));
    }

    @PostMapping("/doctors")
    @Operation(summary = "Create a new doctor")
    public ResponseEntity<?> createDoctor(@RequestBody Map<String, String> body) {
        return createUser(body, "DOCTOR");
    }

    @PutMapping("/doctors/{id}")
    @Operation(summary = "Update a doctor")
    public ResponseEntity<?> updateDoctor(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return updateUser(id, body);
    }

    @DeleteMapping("/doctors/{id}")
    @Operation(summary = "Delete a doctor")
    public ResponseEntity<?> deleteDoctor(@PathVariable Long id) {
        return deleteUser(id);
    }

    /* ══════════════════════════════════════════════════════════
     *  MEDICINE endpoints
     * ══════════════════════════════════════════════════════════ */

    @GetMapping("/medicines")
    @Operation(summary = "List all medicines")
    public ResponseEntity<List<Medicine>> getAllMedicines() {
        return ResponseEntity.ok(medicineRepository.findAll());
    }

    @PostMapping("/medicines")
    @Operation(summary = "Add a new medicine")
    public ResponseEntity<?> addMedicine(@RequestBody Map<String, String> body) {
        try {
            String name = body.get("name");
            if (name == null || name.isBlank()) {
                return ResponseEntity.badRequest().body("Medicine name is required.");
            }
            Medicine med = new Medicine();
            med.setName(name.trim());
            med.setDescription(body.getOrDefault("description", ""));
            String stockStr = body.get("stock");
            med.setStock(stockStr != null ? Integer.parseInt(stockStr) : 0);
            medicineRepository.save(med);
            return ResponseEntity.ok("Medicine added successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/medicines/{id}")
    @Operation(summary = "Delete a medicine")
    public ResponseEntity<?> deleteMedicine(@PathVariable Long id) {
        try {
            int rows = medicineRepository.deleteMedicine(id);
            if (rows == 0) return ResponseEntity.badRequest().body("Medicine not found: " + id);
            return ResponseEntity.ok("Medicine deleted.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /* ══════════════════════════════════════════════════════════
     *  Generic legacy /users endpoint (kept for compatibility)
     * ══════════════════════════════════════════════════════════ */

    @PostMapping("/users")
    @Operation(summary = "Create a patient or doctor (legacy, prefer /patients or /doctors)")
    public ResponseEntity<?> createUserLegacy(@RequestBody Map<String, String> body) {
        String role = body.getOrDefault("role", "");
        return createUser(body, role);
    }

    @PutMapping("/users/{id}")
    @Operation(summary = "Update any user by ID")
    public ResponseEntity<?> updateUserById(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return updateUser(id, body);
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete any user by ID")
    public ResponseEntity<?> deleteUserById(@PathVariable Long id) {
        return deleteUser(id);
    }

    /* ══════════════════════════════════════════════════════════
     *  Shared helpers
     * ══════════════════════════════════════════════════════════ */

    private ResponseEntity<?> createUser(Map<String, String> body, String forcedRole) {
        try {
            String name   = body.get("name");
            String email  = body.get("email");
            String phone  = body.get("phone");
            String role   = (forcedRole != null && !forcedRole.isBlank()) ? forcedRole : body.get("role");
            String rawPwd = body.getOrDefault("password", "changeme123");

            if (name == null || name.isBlank())  return ResponseEntity.badRequest().body("Name is required.");
            if (email == null || email.isBlank()) return ResponseEntity.badRequest().body("Email is required.");
            if (role == null  || role.isBlank())  return ResponseEntity.badRequest().body("Role is required.");

            String upperRole = role.toUpperCase();
            if (!upperRole.equals("PATIENT") && !upperRole.equals("DOCTOR")) {
                return ResponseEntity.badRequest().body("Role must be PATIENT or DOCTOR.");
            }
            if (userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body("Email already registered: " + email);
            }

            User user = new User();
            user.setName(name.trim());
            user.setEmail(email.trim());
            user.setPassword(rawPwd);
            user.setRole(upperRole);
            user.setMobileNumber(phone);
            userRepository.save(user);

            return ResponseEntity.ok(upperRole.charAt(0) + upperRole.substring(1).toLowerCase() + " created successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private ResponseEntity<?> updateUser(Long id, Map<String, String> body) {
        try {
            User existing = userRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("User not found: " + id));

            String name  = body.getOrDefault("name",  existing.getName());
            String email = body.getOrDefault("email", existing.getEmail());
            String phone = body.getOrDefault("phone", existing.getMobileNumber());

            if (!email.equals(existing.getEmail()) && userRepository.findByEmail(email).isPresent()) {
                return ResponseEntity.badRequest().body("Email already in use: " + email);
            }

            userRepository.updateUser(id, name, email, phone);
            return ResponseEntity.ok("User updated successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private ResponseEntity<?> deleteUser(Long id) {
        try {
            int rows = userRepository.deleteUser(id);
            if (rows == 0) return ResponseEntity.badRequest().body("User not found: " + id);
            return ResponseEntity.ok("User deleted successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Cannot delete: may have linked appointments. " + e.getMessage());
        }
    }
}
