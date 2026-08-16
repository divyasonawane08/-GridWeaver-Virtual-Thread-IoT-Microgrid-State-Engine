package com.gridweaver.gridweaver.service;

import org.springframework.stereotype.Service;

import com.gridweaver.gridweaver.model.Telemetry;

import java.util.Random;
import java.util.concurrent.Executors;

@Service
public class IoTDeviceSimulator {

    private final Random random = new Random();

    public void startSimulation(int deviceCount) {

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {

            for (int i = 1; i <= deviceCount; i++) {

                int deviceNumber = i;

                executor.submit(() -> {

                    Telemetry telemetry = generateTelemetry(deviceNumber);

                    System.out.println(
                            "Device: "
                                    + telemetry.getDeviceId()
                                    + " | Power: "
                                    + telemetry.getPower()
                                    + " kW"
                                    + " | Battery: "
                                    + telemetry.getBatteryLevel()
                                    + "%"
                                    + " | Grid Load: "
                                    + telemetry.getGridLoad()
                                    + "%");
                });
            }
        }
    }

    private Telemetry generateTelemetry(int deviceNumber) {

        String deviceId = "SOLAR-" + String.format("%05d", deviceNumber);

        double power = 2 + random.nextDouble() * 8;

        double battery = 20 + random.nextDouble() * 80;

        double gridLoad = 30 + random.nextDouble() * 60;

        double latitude = 19.00 + random.nextDouble() * 0.20;

        double longitude = 72.80 + random.nextDouble() * 0.20;

        return new Telemetry(
                deviceId,
                power,
                battery,
                gridLoad,
                latitude,
                longitude);
    }
}