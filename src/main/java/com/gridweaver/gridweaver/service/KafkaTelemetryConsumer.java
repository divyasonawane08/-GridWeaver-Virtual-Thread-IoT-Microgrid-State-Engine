package com.gridweaver.gridweaver.service;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.gridweaver.gridweaver.model.BatteryState;

@Service
public class KafkaTelemetryConsumer {

    private final BatteryStateService batteryStateService;

    private final GridWebSocketPublisher gridWebSocketPublisher;

    public KafkaTelemetryConsumer(
            BatteryStateService batteryStateService,
            GridWebSocketPublisher gridWebSocketPublisher) {

        this.batteryStateService = batteryStateService;

        this.gridWebSocketPublisher = gridWebSocketPublisher;
    }

    @KafkaListener(topics = "telemetry-topic", groupId = "gridweaver-group")
    public void consume(String message) {

        try {

            System.out.println();
            System.out.println(
                    "======================================");

            System.out.println(
                    "KAFKA MESSAGE RECEIVED");

            System.out.println(
                    "Raw Message: " + message);

            String[] data = message.split(",");

            if (data.length < 6) {

                System.out.println(
                        "Invalid telemetry message");

                return;
            }

            String deviceId = data[0];

            double power = Double.parseDouble(data[1]);

            double batteryLevel = Double.parseDouble(data[2]);

            double gridLoad = Double.parseDouble(data[3]);

            double latitude = Double.parseDouble(data[4]);

            double longitude = Double.parseDouble(data[5]);

            BatteryState state = batteryStateService.calculateState(
                    gridLoad,
                    batteryLevel);

            System.out.println(
                    "Device       : " + deviceId);

            System.out.println(
                    "Power        : " + power + " kW");

            System.out.println(
                    "Battery      : " + batteryLevel + "%");

            System.out.println(
                    "Grid Load    : " + gridLoad + "%");

            System.out.println(
                    "State        : " + state);

            // Send live update to React
            gridWebSocketPublisher.publish(
                    deviceId,
                    power,
                    batteryLevel,
                    gridLoad,
                    latitude,
                    longitude,
                    state);

            System.out.println(
                    "======================================");

        } catch (Exception e) {

            System.err.println(
                    "Error processing telemetry: "
                            + e.getMessage());
        }
    }
}