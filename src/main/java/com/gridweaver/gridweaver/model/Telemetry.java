package com.gridweaver.gridweaver.model;

public class Telemetry {

    private String deviceId;
    private double power;
    private double batteryLevel;
    private double gridLoad;
    private double latitude;
    private double longitude;

    public Telemetry() {
    }

    public Telemetry(
            String deviceId,
            double power,
            double batteryLevel,
            double gridLoad,
            double latitude,
            double longitude) {

        this.deviceId = deviceId;
        this.power = power;
        this.batteryLevel = batteryLevel;
        this.gridLoad = gridLoad;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public String getDeviceId() {
        return deviceId;
    }

    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }

    public double getPower() {
        return power;
    }

    public void setPower(double power) {
        this.power = power;
    }

    public double getBatteryLevel() {
        return batteryLevel;
    }

    public void setBatteryLevel(double batteryLevel) {
        this.batteryLevel = batteryLevel;
    }

    public double getGridLoad() {
        return gridLoad;
    }

    public void setGridLoad(double gridLoad) {
        this.gridLoad = gridLoad;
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
}