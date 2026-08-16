package com.gridweaver.gridweaver.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.Executors;

@Service
public class VirtualThreadService {

    public void processDevices(int numberOfDevices) {

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {

            for (int i = 0; i < numberOfDevices; i++) {

                int deviceId = i;

                executor.submit(() -> {

                    processDevice(deviceId);

                });
            }
        }
    }

    private void processDevice(int deviceId) {

        System.out.println(
                "Processing device " +
                        deviceId +
                        " on " +
                        Thread.currentThread());
    }
}