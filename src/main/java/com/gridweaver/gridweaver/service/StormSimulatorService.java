package com.gridweaver.gridweaver.service;

import org.springframework.stereotype.Service;

import com.gridweaver.gridweaver.model.Telemetry;

import java.util.concurrent.Executors;

@Service
public class StormSimulatorService {

    private final KafkaTelemetryProducer kafkaProducer;

    public StormSimulatorService(
            KafkaTelemetryProducer kafkaProducer) {

        this.kafkaProducer = kafkaProducer;
    }

    public void simulateStorm(int deviceCount) {

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {

            for (int i = 1; i <= deviceCount; i++) {

                int deviceNumber = i;

                executor.submit(() -> {

                    String deviceId = "SOLAR-" +
                            String.format(
                                    "%05d",
                                    deviceNumber);

                    double power = 0.5;

                    double battery = 50 + Math.random() * 40;

                    double gridLoad = 85 + Math.random() * 15;

                    double latitude = 19.00 +
                            Math.random() * 0.20;

                    double longitude = 72.80 +
                            Math.random() * 0.20;

                    Telemetry telemetry = new Telemetry(
                            deviceId,
                            power,
                            battery,
                            gridLoad,
                            latitude,
                            longitude);

                    String message = telemetry.getDeviceId()
                            + ","
                            + telemetry.getPower()
                            + ","
                            + telemetry.getBatteryLevel()
                            + ","
                            + telemetry.getGridLoad()
                            + ","
                            + telemetry.getLatitude()
                            + ","
                            + telemetry.getLongitude();

                    kafkaProducer.sendTelemetry(
                            deviceId,
                            message);
                });
            }
        }
    }
}