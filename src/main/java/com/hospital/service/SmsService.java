package com.hospital.service;

import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsService.class);

    public void sendSms(String mobileNumber, String message) {

        log.info("============== MOCK SMS SERVICE ==============");
        log.info("Sending SMS to: {}", mobileNumber);
        log.info("Message Content: {}", message);
        log.info("==============================================");
    }
}
