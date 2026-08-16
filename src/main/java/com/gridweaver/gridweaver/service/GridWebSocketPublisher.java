package com.gridweaver.gridweaver.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.gridweaver.gridweaver.model.BatteryState;
import com.gridweaver.gridweaver.model.GridUpdate;

@Service
public class GridWebSocketPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public GridWebSocketPublisher(
            SimpMessagingTemplate messagingTemplate) {

        this.messagingTemplate = messagingTemplate;
    }

    public void publish(
            String deviceId,
            double power,
            double batteryLevel,
            double gridLoad,
            double latitude,
            double longitude,
            BatteryState state) {

        GridUpdate update = new GridUpdate(
                deviceId,
                power,
                batteryLevel,
                gridLoad,
                latitude,
                longitude,
                state);

        messagingTemplate.convertAndSend(
                "/topic/grid",
                update);

        System.out.println(
                "WEBSOCKET SENT → "
                        + deviceId
                        + " → "
                        + state);
    }
}