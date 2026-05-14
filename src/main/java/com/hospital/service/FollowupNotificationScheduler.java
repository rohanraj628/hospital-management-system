package com.hospital.service;

import com.hospital.dto.FollowupDto;
import com.hospital.repository.FollowupRepository;
import com.hospital.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class FollowupNotificationScheduler {

    private static final Logger log = LoggerFactory.getLogger(FollowupNotificationScheduler.class);

    private final FollowupRepository followupRepository;
    private final UserRepository userRepository;
    private final SmsService smsService;

    public FollowupNotificationScheduler(
            FollowupRepository followupRepository,
            UserRepository userRepository,
            SmsService smsService) {
        this.followupRepository = followupRepository;
        this.userRepository = userRepository;
        this.smsService = smsService;
    }

    /**
     * Runs every day at 9:00 AM.
     * Sends an SMS reminder to patients whose follow-up is due today or tomorrow.
     *
     * Cron: second minute hour day month weekday
     * "0 0 9 * * *"  → every day at 09:00
     *
     * To test quickly, change the cron to "0 * * * * *" (every minute).
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void notifyPatientsForUpcomingFollowups() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        log.info("=== Follow-Up Notification Scheduler running for date range [{} - {}] ===", today, tomorrow);

        List<FollowupDto> dueFollowups = followupRepository.findDueSoon(today, tomorrow);

        if (dueFollowups.isEmpty()) {
            log.info("No upcoming follow-ups found. Scheduler done.");
            return;
        }

        log.info("Found {} follow-up(s) due soon.", dueFollowups.size());

        for (FollowupDto followup : dueFollowups) {
            try {
                // Get patient's mobile number
                userRepository.findById(followup.getPatientId()).ifPresent(patient -> {
                    if (patient.getMobileNumber() == null || patient.getMobileNumber().isBlank()) {
                        log.warn("Patient {} (ID: {}) has no mobile number registered. Skipping SMS.",
                                followup.getPatientName(), followup.getPatientId());
                        return;
                    }

                    String dueLabel = followup.getDueDate().equals(today) ? "TODAY" : "TOMORROW";
                    String message = String.format(
                            "Dear %s, this is a reminder from the Hospital Management System. " +
                            "Your follow-up appointment with Dr. %s is scheduled for %s (%s). " +
                            "Please ensure you visit on time. For queries, contact the hospital.",
                            followup.getPatientName(),
                            followup.getDoctorName(),
                            followup.getDueDate(),
                            dueLabel
                    );

                    smsService.sendSms(patient.getMobileNumber(), message);
                    log.info("Notified patient '{}' (mobile: {}) for follow-up on {}.",
                            followup.getPatientName(), patient.getMobileNumber(), followup.getDueDate());
                });
            } catch (Exception e) {
                log.error("Failed to notify patient for follow-up ID {}: {}", followup.getId(), e.getMessage());
            }
        }

        log.info("=== Follow-Up Notification Scheduler finished ===");
    }
}
