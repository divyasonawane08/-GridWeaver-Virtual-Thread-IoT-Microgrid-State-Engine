package com.gridweaver.gridweaver;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GridweaverApplication {

	public static void main(String[] args) {

		SpringApplication.run(GridweaverApplication.class, args);

		System.out.println("=================================");
		System.out.println("     GRIDWEAVER STARTED");
		System.out.println("     Java 21 Virtual Threads");
		System.out.println("=================================");
	}
}