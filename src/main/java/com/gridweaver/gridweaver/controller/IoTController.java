package com.gridweaver.gridweaver.controller;

import org.springframework.web.bind.annotation.*;

import com.gridweaver.gridweaver.service.IoTDeviceSimulator;

@RestController
@RequestMapping("/api/iot")
public class IoTController {

    private final IoTDeviceSimulator simulator;

    public IoTController(IoTDeviceSimulator simulator) {
        this.simulator = simulator;
    }

    @GetMapping("/simulate/{count}")
    public String simulate(@PathVariable int count) {

        simulator.startSimulation(count);

        return "IoT simulation started for "
                + count
                + " devices";
    }
}