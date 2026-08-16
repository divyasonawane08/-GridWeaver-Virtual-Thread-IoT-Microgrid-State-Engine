package com.gridweaver.gridweaver.service;

import org.springframework.stereotype.Service;

import com.gridweaver.gridweaver.config.StateMachineConfig;
import com.gridweaver.gridweaver.model.BatteryEvent;
import com.gridweaver.gridweaver.model.BatteryState;

@Service
public class BatteryStateService {

    private final StateMachineConfig stateMachineConfig;

    public BatteryStateService(
            StateMachineConfig stateMachineConfig) {

        this.stateMachineConfig = stateMachineConfig;
    }

    public BatteryState calculateState(
            double gridLoad,
            double batteryLevel) {

        BatteryState currentState = BatteryState.IDLE;

        BatteryEvent event;

        if (batteryLevel <= 10) {

            event = BatteryEvent.LOW_BATTERY;

        } else if (gridLoad > 80) {

            event = BatteryEvent.START_DISCHARGING;

        } else if (gridLoad < 40) {

            event = BatteryEvent.START_CHARGING;

        } else {

            event = BatteryEvent.STOP_CHARGING;
        }

        return stateMachineConfig.determineState(
                currentState,
                event);
    }
}