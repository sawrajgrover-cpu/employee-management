# 👥 Employee Management System

A full-stack employee management application built with **Spring Boot** (REST API) and **React + Vite** (frontend).

## ✨ Features

- **Employee CRUD** — Create, read, update, delete employees with full validation
- **Department Management** — Manage departments with employee counts
- **Search & Filter** — Search employees by name, email, job title, city; filter by department and status
- **Pagination** — Server-side pagination with configurable page size
- **DTOs & Validation** — Bean Validation on all inputs, meaningful error messages
- **Department Mapping** — Many-to-one relationship between employees and departments
- **RESTful API** — Clean layered MVC architecture with DTO pattern

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│              React Frontend             │
│   (Vite, React Router, Axios, RHF)      │
└──────────────────┬──────────────────────┘
                   │ HTTP REST API
┌──────────────────▼──────────────────────┐
│         Spring Boot Backend             │
│  Controller → Service → Repository      │
│  DTO Pattern | Bean Validation          │
└──────────────────┬──────────────────────┘
                   │ JPA / Hibernate
┌──────────────────▼──────────────────────┐
│              MySQL Database             │
│    employees | departments tables       │
└─────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3.2 | Core framework |
| Spring Web | REST API endpoints |
| Spring Data JPA | Database operations |
| Bean Validation | Input validation |
| Hibernate | ORM / entity mapping |
| MySQL | Production database |
| Lombok | Boilerplate reduction |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite | Build tool & dev server |
| React Router DOM | Client-side routing |
| Axios | HTTP requests |
| React Hook Form | Form state & validation |
| React Hot Toast | Notifications |

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8+
- Node.js 18+

### Backend Setup

```bash
# 1. Create MySQL database
mysql -u root -p
CREATE DATABASE employee_management;
EXIT;

# 2. Configure credentials
cd backend/src/main/resources
# Edit application.properties — set your MySQL username/password

# 3. Run the backend
cd backend
mvn spring-boot:run
# API runs at http://localhost:8080
```

### Frontend Setup

```bash
cd frontend

# Copy and configure environment
cp .env.example .env
# .env already points to http://localhost:8080/api by default

# Install & run
npm install
npm run dev
# App runs at http://localhost:5173
```

## 📡 API Reference

### Employees

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | List/search employees (paginated) |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees/{id}` | Get employee by ID |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

#### Search Parameters
```
GET /api/employees?keyword=john&departmentId=1&status=ACTIVE&page=0&size=10&sortBy=firstName&sortDir=asc
```

### Departments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/departments` | List all departments |
| GET | `/api/departments/summary` | Lightweight list (id + name) |
| POST | `/api/departments` | Create department |
| GET | `/api/departments/{id}` | Get department by ID |
| PUT | `/api/departments/{id}` | Update department |
| DELETE | `/api/departments/{id}` | Delete department |

### Response Format

All endpoints return a consistent wrapper:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

Paginated responses include:
```json
{
  "content": [...],
  "pageNumber": 0,
  "pageSize": 10,
  "totalElements": 42,
  "totalPages": 5,
  "first": true,
  "last": false
}
```

## 📁 Project Structure

```
employee-management/
├── backend/
│   └── src/main/java/com/employee/management/
│       ├── controller/         # REST controllers
│       ├── service/            # Business logic
│       ├── repository/         # JPA repositories
│       ├── model/              # JPA entities
│       ├── dto/                # Request/Response DTOs
│       ├── exception/          # Custom exceptions + global handler
│       └── config/             # CORS & web config
└── frontend/
    └── src/
        ├── api/                # Axios config & API calls
        ├── pages/              # EmployeeList, EmployeeForm, EmployeeDetail, Departments
        └── components/         # Reusable UI components
```

## 🔑 Key Design Patterns

- **Layered MVC Architecture** — strict Controller → Service → Repository separation
- **DTO Pattern** — Request/Response DTOs prevent entity leakage
- **Entity-Relationship Model** — Employee ↔ Department (ManyToOne)
- **RESTful API** — Proper HTTP verbs, status codes, and consistent response envelope
- **Global Exception Handling** — Centralized error responses with field-level validation errors
