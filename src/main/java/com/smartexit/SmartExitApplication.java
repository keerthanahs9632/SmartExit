package com.smartexit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class SmartExitApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartExitApplication.class, args);
        System.out.println("\n===========================================");
        System.out.println("SmartExit Application Started Successfully!");
        System.out.println("Access at: http://localhost:8080");
        System.out.println("===========================================\n");
    }
}
