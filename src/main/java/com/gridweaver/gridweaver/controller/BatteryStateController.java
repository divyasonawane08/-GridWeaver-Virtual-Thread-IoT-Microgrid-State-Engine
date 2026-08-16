package com.gridweaver.gridweaver.controller;

import org.springframework.web.bind.annotation.*;

import com.gridweaver.gridweaver.model.BatteryState;
import com.gridweaver.gridweaver.service.BatteryStateService;

@RestController
@RequestMapping("/api/battery")
public class BatteryStateController {

    private final BatteryStateService batteryStateService;

    public BatteryStateController(
            BatteryStateService batteryStateService) {

        this.batteryStateService = batteryStateService;
    }

    @GetMapping("/state")
    public String getState(
            @RequestParam double gridLoad,
            @RequestParam double batteryLevel) {

        BatteryState state = batteryStateService.calculateState(
                gridLoad,
                batteryLevel);

        return "Grid Load: " + gridLoad +
                "% | Battery: " + batteryLevel +
                "% | State: " + state;
    }
}