package com.employee.management.service;

import com.employee.management.dto.DepartmentDTO;
import com.employee.management.dto.EmployeeDTO;
import com.employee.management.dto.PagedResponse;
import com.employee.management.exception.DuplicateResourceException;
import com.employee.management.exception.ResourceNotFoundException;
import com.employee.management.model.Department;
import com.employee.management.model.Employee;
import com.employee.management.model.Employee.EmployeeStatus;
import com.employee.management.repository.DepartmentRepository;
import com.employee.management.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    public EmployeeDTO.Response createEmployee(EmployeeDTO.Request request) {
        if (employeeRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new DuplicateResourceException("Employee with email '" + request.getEmail() + "' already exists");
        }
        Employee emp = buildEmployee(new Employee(), request);
        return toResponse(employeeRepository.save(emp));
    }

    @Transactional(readOnly = true)
    public PagedResponse<EmployeeDTO.Summary> searchEmployees(
            String keyword, Long departmentId, EmployeeStatus status,
            int page, int size, String sortBy, String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, Math.min(size, 100), sort);

        Page<Employee> result = employeeRepository.searchEmployees(keyword, departmentId, status, pageable);
        Page<EmployeeDTO.Summary> mapped = result.map(this::toSummary);
        return PagedResponse.of(mapped);
    }

    @Transactional(readOnly = true)
    public EmployeeDTO.Response getEmployeeById(Long id) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
        return toResponse(emp);
    }

    public EmployeeDTO.Response updateEmployee(Long id, EmployeeDTO.Request request) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        if (!emp.getEmail().equalsIgnoreCase(request.getEmail())
                && employeeRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new DuplicateResourceException("Employee with email '" + request.getEmail() + "' already exists");
        }

        buildEmployee(emp, request);
        return toResponse(employeeRepository.save(emp));
    }

    public void deleteEmployee(Long id) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
        employeeRepository.delete(emp);
    }

    private Employee buildEmployee(Employee emp, EmployeeDTO.Request req) {
        emp.setFirstName(req.getFirstName());
        emp.setLastName(req.getLastName());
        emp.setEmail(req.getEmail());
        emp.setPhone(req.getPhone());
        emp.setJobTitle(req.getJobTitle());
        emp.setSalary(req.getSalary());
        emp.setHireDate(req.getHireDate());
        emp.setAddress(req.getAddress());
        emp.setCity(req.getCity());
        emp.setCountry(req.getCountry());
        emp.setStatus(req.getStatus() != null ? req.getStatus() : EmployeeStatus.ACTIVE);

        if (req.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", req.getDepartmentId()));
            emp.setDepartment(dept);
        } else {
            emp.setDepartment(null);
        }
        return emp;
    }

    private EmployeeDTO.Response toResponse(Employee emp) {
        return EmployeeDTO.Response.builder()
                .id(emp.getId())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .email(emp.getEmail())
                .phone(emp.getPhone())
                .jobTitle(emp.getJobTitle())
                .salary(emp.getSalary())
                .hireDate(emp.getHireDate())
                .address(emp.getAddress())
                .city(emp.getCity())
                .country(emp.getCountry())
                .status(emp.getStatus())
                .department(emp.getDepartment() != null
                        ? DepartmentDTO.Summary.builder()
                            .id(emp.getDepartment().getId())
                            .name(emp.getDepartment().getName())
                            .build()
                        : null)
                .build();
    }

    private EmployeeDTO.Summary toSummary(Employee emp) {
        return EmployeeDTO.Summary.builder()
                .id(emp.getId())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .email(emp.getEmail())
                .jobTitle(emp.getJobTitle())
                .status(emp.getStatus())
                .department(emp.getDepartment() != null
                        ? DepartmentDTO.Summary.builder()
                            .id(emp.getDepartment().getId())
                            .name(emp.getDepartment().getName())
                            .build()
                        : null)
                .build();
    }
}
