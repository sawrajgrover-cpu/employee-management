package com.employee.management.repository;

import com.employee.management.model.Employee;
import com.employee.management.model.Employee.EmployeeStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    boolean existsByEmailIgnoreCase(String email);

    Optional<Employee> findByEmailIgnoreCase(String email);

    // Search by keyword across multiple fields with optional department/status filters
    @Query("""
        SELECT e FROM Employee e
        LEFT JOIN e.department d
        WHERE (:keyword IS NULL OR :keyword = '' OR
               LOWER(e.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.jobTitle) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.city) LIKE LOWER(CONCAT('%', :keyword, '%')))
        AND (:departmentId IS NULL OR d.id = :departmentId)
        AND (:status IS NULL OR e.status = :status)
        """)
    Page<Employee> searchEmployees(
            @Param("keyword") String keyword,
            @Param("departmentId") Long departmentId,
            @Param("status") EmployeeStatus status,
            Pageable pageable
    );

    Page<Employee> findByDepartmentId(Long departmentId, Pageable pageable);

    Page<Employee> findByStatus(EmployeeStatus status, Pageable pageable);

    long countByDepartmentId(Long departmentId);

    long countByStatus(EmployeeStatus status);
}
