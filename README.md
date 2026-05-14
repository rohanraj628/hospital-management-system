<div align="center">
  <img src="https://img.icons8.com/color/150/000000/hospital.png" alt="Hospital Logo"/>
  <h1>🏥 Hospital Management System</h1>
  <p><i>A comprehensive Fullstack Medical Facility Management Application.</i></p>
  
  [![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://www.oracle.com/java/)
  [![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.4-6DB33F?logo=spring)](https://spring.io/)
  [![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)](https://vitejs.dev/)
  [![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
  [![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
</div>

---

## 🎯 Overview

The **Hospital Management System** is a modern, robust full-stack application designed to streamline the administrative, medical, and operational processes of a healthcare facility. Built with a powerful **Spring Boot** backend and a lightning-fast **React (Vite)** frontend, it provides secure data handling and an intuitive user interface.

## ✨ Key Features

*   **🔒 Secure Authentication:** Role-based access control (RBAC) using **JWT (JSON Web Tokens)** and Spring Security.
*   **🧑‍⚕️ Patient & Doctor Portals:** Dedicated dashboards tailored to different hospital roles.
*   **📅 Appointment Scheduling:** Seamless appointment booking and management workflows.
*   **✉️ Email Notifications:** Automated system alerts and confirmations via Spring Mail.
*   **🗄️ Database Migrations:** Version-controlled database schema management using **Flyway**.
*   **🐳 Containerized Database:** Simple setup with a pre-configured **MySQL Docker Compose** environment.
*   **📚 API Documentation:** Automatically generated, interactive API specifications via **Swagger / OpenAPI**.

## 🧰 Tech Stack

**Backend:**
*   Java 21
*   Spring Boot 3.2.4 (Web, Data JDBC, Security, Mail, Validation)
*   JJWT (Authentication)
*   Flyway (Database Migrations)
*   Springdoc OpenAPI (Swagger)
*   Lombok

**Frontend:**
*   React 18
*   Vite 5
*   React Router DOM (Client-side routing)

**Infrastructure:**
*   Docker & Docker Compose
*   MySQL 8.0 (Production DB)
*   H2 (In-Memory/Testing DB)

## 🚀 Setup & Installation

### 1. Prerequisites
*   [Java JDK 21](https://www.oracle.com/java/technologies/downloads/)
*   [Node.js](https://nodejs.org/) (v18+)
*   [Maven](https://maven.apache.org/)
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 2. Start the Database (Docker)
Open a terminal in the root directory and start the MySQL container:
```bash
docker-compose up -d
```
*(The database will run on port `3200` with the database name `hospital_new`)*

### 3. Run the Backend API (Spring Boot)
In the root directory, use Maven to start the Spring Boot server:
```bash
mvn spring-boot:run
```
*   **API runs on:** `http://localhost:8080`
*   **Swagger UI:** `http://localhost:8080/swagger-ui.html`

### 4. Run the Frontend (React + Vite)
Open a new terminal, navigate to the `frontend` folder, install dependencies, and start the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
*   **Frontend runs on:** `http://localhost:5173` (or the port specified by Vite)

## 📁 Project Structure

```
hospital-management-system/
│
├── src/main/java/com/hospital/     # Spring Boot Backend Code
│   ├── controller/                 # REST API Endpoints
│   ├── service/                    # Business Logic
│   ├── repository/                 # Database Access Layer
│   ├── security/                   # JWT & Spring Security Configs
│   ├── model/ & dto/               # Entities & Data Transfer Objects
│   └── exception/                  # Global Error Handling
│
├── frontend/                       # React (Vite) Frontend Application
│   ├── src/                        # React Components, Pages, and Hooks
│   ├── package.json                # Node dependencies
│   └── vite.config.js              # Vite bundler configuration
│
├── docker-compose.yml              # MySQL Database Container Setup
└── pom.xml                         # Maven Backend Dependencies
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
