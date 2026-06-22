package com.employee.management.dto;

import com.employee.management.model.Employee.EmployeeStatus;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

public class EmployeeDTO {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Request {

        @NotBlank(message = "First name is required")
        @Size(min = 2, max = 50)
        private String firstName;

        @NotBlank(message = "Last name is required")
        @Size(min = 2, max = 50)
        private String lastName;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @Pattern(regexp = "^[+]?[0-9]{10,15}$", message = "Phone number must be valid")
        private String phone;

        @NotBlank(message = "Job title is required")
        private String jobTitle;

        @DecimalMin(value = "0.0", message = "Salary must be non-negative")
        private Double salary;

        private LocalDate hireDate;

        private String address;
        private String city;
        private String country;

        private EmployeeStatus status;

        private Long departmentId;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Response {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String jobTitle;
        private Double salary;
        private LocalDate hireDate;
        private String address;
        private String city;
        private String country;
        private EmployeeStatus status;
        private DepartmentDTO.Summary department;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Summary {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String jobTitle;
        private EmployeeStatus status;
        private DepartmentDTO.Summary department;
    }
}
