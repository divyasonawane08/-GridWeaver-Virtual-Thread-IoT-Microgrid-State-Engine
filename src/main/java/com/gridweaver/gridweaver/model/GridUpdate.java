package com.gridweaver.gridweaver.model;

public class GridUpdate {

    private String deviceId;

    private double power;

    private double batteryLevel;

    private double gridLoad;

    private double latitude;

    private double longitude;

    private BatteryState state;

    public GridUpdate() {
    }

    public GridUpdate(
            String deviceId,
            double power,
            double batteryLevel,
            double gridLoad,
            double latitude,
            double longitude,
            BatteryState state) {

        this.deviceId = deviceId;
        this.power = power;
        this.batteryLevel = batteryLevel;
        this.gridLoad = gridLoad;
        this.latitude = latitude;
        this.longitude = longitude;
        this.state = state;
    }

    public String getDeviceId() {
        return deviceId;
    }

    public double getPower() {
        return power;
    }

    public double getBatteryLevel() {
        return batteryLevel;
    }

    public double getGridLoad() {
        return gridLoad;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public BatteryState getState() {
        return state;
    }

    public void setDeviceId(String deviceId) {
        this.deviceId = deviceId;
    }

    public void setPower(double power) {
        this.power = power;
    }

    public void setBatteryLevel(double batteryLevel) {
        this.batteryLevel = batteryLevel;
    }

    public void setGridLoad(double gridLoad) {
        this.gridLoad = gridLoad;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public void setState(BatteryState state) {
        this.state = state;
    }
}