package com.employee.management.service;

import com.employee.management.dto.DepartmentDTO;
import com.employee.management.exception.DuplicateResourceException;
import com.employee.management.exception.ResourceNotFoundException;
import com.employee.management.model.Department;
import com.employee.management.repository.DepartmentRepository;
import com.employee.management.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    public DepartmentDTO.Response createDepartment(DepartmentDTO.Request request) {
        if (departmentRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException("Department with name '" + request.getName() + "' already exists");
        }
        Department dept = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .location(request.getLocation())
                .build();
        return toResponse(departmentRepository.save(dept));
    }

    @Transactional(readOnly = true)
    public List<DepartmentDTO.Response> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(d -> {
                    DepartmentDTO.Response res = toResponse(d);
                    res.setEmployeeCount(employeeRepository.countByDepartmentId(d.getId()));
                    return res;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepartmentDTO.Response getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        DepartmentDTO.Response res = toResponse(dept);
        res.setEmployeeCount(employeeRepository.countByDepartmentId(id));
        return res;
    }

    public DepartmentDTO.Response updateDepartment(Long id, DepartmentDTO.Request request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));

        if (!dept.getName().equalsIgnoreCase(request.getName())
                && departmentRepository.existsByNameIgnoreCase(request.getName())) {
            throw new DuplicateResourceException("Department with name '" + request.getName() + "' already exists");
        }

        dept.setName(request.getName());
        dept.setDescription(request.getDescription());
        dept.setLocation(request.getLocation());
        return toResponse(departmentRepository.save(dept));
    }

    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        departmentRepository.delete(dept);
    }

    @Transactional(readOnly = true)
    public List<DepartmentDTO.Summary> getAllDepartmentSummaries() {
        return departmentRepository.findAll().stream()
                .map(d -> DepartmentDTO.Summary.builder().id(d.getId()).name(d.getName()).build())
                .collect(Collectors.toList());
    }

    private DepartmentDTO.Response toResponse(Department dept) {
        return DepartmentDTO.Response.builder()
                .id(dept.getId())
                .name(dept.getName())
                .description(dept.getDescription())
                .location(dept.getLocation())
                .employeeCount(0L)
                .build();
    }
}
