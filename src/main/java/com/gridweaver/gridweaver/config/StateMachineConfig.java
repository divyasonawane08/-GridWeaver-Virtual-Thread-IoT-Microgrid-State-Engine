package com.gridweaver.gridweaver.config;

import org.springframework.context.annotation.Configuration;

import com.gridweaver.gridweaver.model.BatteryEvent;
import com.gridweaver.gridweaver.model.BatteryState;

@Configuration
public class StateMachineConfig {

    /*
     * GridWeaver state machine rules
     *
     * IDLE
     * ↓ START_CHARGING
     * CHARGING
     *
     * IDLE
     * ↓ START_DISCHARGING
     * DISCHARGING
     *
     * Any state
     * ↓ DEVICE_ERROR
     * FAULT
     */

    public BatteryState determineState(
            BatteryState currentState,
            BatteryEvent event) {

        switch (event) {

            case START_CHARGING:
                return BatteryState.CHARGING;

            case STOP_CHARGING:
                return BatteryState.IDLE;

            case START_DISCHARGING:
                return BatteryState.DISCHARGING;

            case LOW_BATTERY:
                return BatteryState.IDLE;

            case DEVICE_ERROR:
                return BatteryState.FAULT;

            case RESET:
                return BatteryState.IDLE;

            default:
                return currentState;
        }
    }
}