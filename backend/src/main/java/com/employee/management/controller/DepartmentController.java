package com.employee.management.controller;

import com.employee.management.dto.ApiResponse;
import com.employee.management.dto.DepartmentDTO;
import com.employee.management.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    @PostMapping
    public ResponseEntity<ApiResponse<DepartmentDTO.Response>> create(
            @Valid @RequestBody DepartmentDTO.Request request) {
        DepartmentDTO.Response created = departmentService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Department created successfully", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DepartmentDTO.Response>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getAllDepartments()));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<List<DepartmentDTO.Summary>>> getSummaries() {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getAllDepartmentSummaries()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartmentDTO.Response>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getDepartmentById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DepartmentDTO.Response>> update(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentDTO.Request request) {
        return ResponseEntity.ok(ApiResponse.success("Department updated successfully",
                departmentService.updateDepartment(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok(ApiResponse.success("Department deleted successfully", null));
    }
}
