package com.gridweaver.gridweaver.controller;

import org.springframework.web.bind.annotation.*;

import com.gridweaver.gridweaver.service.VirtualThreadService;

@RestController
@RequestMapping("/api/grid")
public class DeviceController {

    private final VirtualThreadService service;

    public DeviceController(VirtualThreadService service) {
        this.service = service;
    }

    @GetMapping("/simulate/{count}")
    public String simulate(@PathVariable int count) {

        service.processDevices(count);

        return "Started processing " +
                count +
                " devices using Virtual Threads";
    }
}