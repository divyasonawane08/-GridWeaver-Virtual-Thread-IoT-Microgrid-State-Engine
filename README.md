# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.


GridWeaver – Project Details

<img width="1366" height="725" alt="GridWeaver Image" src="https://github.com/user-attachments/assets/7181dcd2-95d4-4839-babb-d0fea3c87b9a" />


GridWeaver is a real-time IoT microgrid monitoring and management system designed to handle thousands of energy devices such as solar panels and batteries.

Backend: Java 21, Spring Boot, Virtual Threads, Spring State Machine, Kafka
Frontend: React, Leaflet/Mapbox
Communication: WebSocket for real-time updates
Database: Can be integrated with MySQL
Main Feature: Handles thousands of concurrent IoT connections efficiently.
State Management: Automatically changes battery states based on grid conditions, e.g. Grid Load > 80% → Battery Discharge.
Visualization: Displays IoT devices on a live city map with different status indicators.
