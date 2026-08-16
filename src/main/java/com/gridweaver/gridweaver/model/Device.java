package com.gridweaver.gridweaver.model;

public class Device {

    private String deviceId;
    private String type;
    private double latitude;
    private double longitude;
    private double power;
    private String state;

    public Device() {
    }

    public Device(
            String deviceId,
            String type,
            double latitude,
            double longitude,
            double power,
            String state) {

        this.deviceId = deviceId;
        this.type = type;
        this.latitude = latitude;
        this.longitude = longitude;
        this.power = power;
        this.state = state;
    }

    public String getDeviceId() {
        return deviceId;
    }

    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public double getLatitude() {
        return latitude;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public double getPower() {
        return power;
    }

    public void setPower(double power) {
        this.power = power;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }
}