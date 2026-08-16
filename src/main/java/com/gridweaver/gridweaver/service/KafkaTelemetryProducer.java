package com.gridweaver.gridweaver.service;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class KafkaTelemetryProducer {

    private static final String TOPIC = "telemetry-topic";

    private final KafkaTemplate<String, String> kafkaTemplate;

    public KafkaTelemetryProducer(
            KafkaTemplate<String, String> kafkaTemplate) {

        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendTelemetry(
            String deviceId,
            String telemetry) {

        kafkaTemplate.send(
                TOPIC,
                deviceId,
                telemetry);

        System.out.println(
                "Kafka SEND → "
                        + deviceId
                        + " → "
                        + telemetry);
    }
}