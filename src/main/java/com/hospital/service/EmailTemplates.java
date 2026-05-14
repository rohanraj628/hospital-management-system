package com.hospital.service;

public final class EmailTemplates {
    private EmailTemplates() {}

    private static String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private static String layout(String preheader, String title, String bodyHtml) {
        String safePreheader = escapeHtml(preheader);
        String safeTitle = escapeHtml(title);
        int year = java.time.Year.now().getValue();

        return """
                <!doctype html>
                <html lang="en">
                  <head>
                    <meta charset="utf-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1" />
                    <title>%s</title>
                  </head>
                  <body style="margin:0;padding:0;background:#f5f7fb;font-family:Arial,Helvetica,sans-serif;">
                    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
                      %s
                    </div>
                    <table role="presentation" cellpadding="0" cellspacing="0" width="100%%" style="background:#f5f7fb;">
                      <tr>
                        <td align="center" style="padding:24px 12px;">
                          <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(16,24,40,0.08);">
                            <tr>
                              <td style="background:#7c3aed;padding:28px 24px;text-align:center;">
                                <div style="color:#ffffff;font-size:14px;letter-spacing:2px;font-weight:700;opacity:.9;">
                                  HOSPITAL MANAGEMENT SYSTEM
                                </div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:28px 24px 8px 24px;">
                                <div style="font-size:22px;line-height:30px;color:#111827;font-weight:800;">
                                  %s
                                </div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding:0 24px 28px 24px;">
                                %s
                              </td>
                            </tr>
                            <tr>
                              <td style="background:#f9fafb;padding:18px 24px;text-align:center;color:#6b7280;font-size:12px;line-height:18px;">
                                © %d Hospital Management System. All rights reserved.
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>
                """.formatted(safeTitle, safePreheader, safeTitle, bodyHtml, year);
    }

    public static String welcomeEmail(String userName) {
        String safeName = escapeHtml(userName);
        String title = "Welcome to Hospital Management System, " + safeName + "!";

        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Your account is ready. You can now use the portal to manage appointments, prescriptions, and updates from your care team.
                </div>
                <div style="margin-top:18px;padding:14px 16px;background:#eef2ff;border:1px solid #e0e7ff;border-radius:12px;color:#3730a3;font-size:13px;line-height:20px;">
                  If you didn’t create this account, you can ignore this email.
                </div>
                """;

        return layout("Welcome to HMS", title, body);
    }

    public static String appointmentConfirmedPatientEmail(String patientName, String doctorName, String slotDate, String startTime) {
        String title = "Appointment confirmed";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Hello <b>%s</b>, your appointment with <b>%s</b> is confirmed.
                </div>
                <div style="margin-top:14px;padding:14px 16px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:12px;color:#111827;font-size:13px;line-height:20px;">
                  <b>Date:</b> %s<br/>
                  <b>Time:</b> %s
                </div>
                """.formatted(escapeHtml(patientName), escapeHtml(doctorName), escapeHtml(slotDate), escapeHtml(startTime));
        return layout("Your appointment is confirmed", title, body);
    }

    public static String appointmentScheduledDoctorEmail(String doctorName, String patientName, String slotDate, String startTime) {
        String title = "New appointment scheduled";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Dr. <b>%s</b>, you have a new appointment with <b>%s</b>.
                </div>
                <div style="margin-top:14px;padding:14px 16px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:12px;color:#111827;font-size:13px;line-height:20px;">
                  <b>Date:</b> %s<br/>
                  <b>Time:</b> %s
                </div>
                """.formatted(escapeHtml(doctorName), escapeHtml(patientName), escapeHtml(slotDate), escapeHtml(startTime));
        return layout("New appointment scheduled", title, body);
    }

    public static String timetableAllocationEmail(String doctorName, String slotDate, String startTime) {
        String title = "Timetable slot allocated";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Dr. <b>%s</b>, a new timetable slot has been allocated to you.
                </div>
                <div style="margin-top:14px;padding:14px 16px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:12px;color:#111827;font-size:13px;line-height:20px;">
                  <b>Date:</b> %s<br/>
                  <b>Time:</b> %s
                </div>
                """.formatted(escapeHtml(doctorName), escapeHtml(slotDate), escapeHtml(startTime));
        return layout("New timetable allocation", title, body);
    }

    public static String prescriptionIssuedEmail(String patientName) {
        String title = "New prescription issued";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Hello <b>%s</b>, a new prescription has been issued for you.
                </div>
                <div style="margin-top:14px;font-size:14px;line-height:22px;color:#4b5563;">
                  Please check your patient portal for details.
                </div>
                """.formatted(escapeHtml(patientName));
        return layout("New prescription issued", title, body);
    }

    public static String passwordResetOtpEmail(String otp) {
        String title = "Password reset OTP";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Use the OTP below to reset your password. It is valid for <b>10 minutes</b>.
                </div>
                <div style="margin-top:14px;padding:16px 18px;background:#111827;border-radius:12px;color:#ffffff;font-size:20px;letter-spacing:3px;font-weight:800;text-align:center;">
                  %s
                </div>
                <div style="margin-top:14px;font-size:13px;line-height:20px;color:#6b7280;">
                  If you didn’t request this, you can ignore this email.
                </div>
                """.formatted(escapeHtml(otp));
        return layout("OTP for password reset", title, body);
    }

    public static String passwordResetSuccessEmail() {
        String title = "Password reset successful";
        String body = """
                <div style="font-size:14px;line-height:22px;color:#4b5563;">
                  Your password has been successfully reset. If you didn’t perform this change, please contact support immediately.
                </div>
                """;
        return layout("Password reset successful", title, body);
    }
}

