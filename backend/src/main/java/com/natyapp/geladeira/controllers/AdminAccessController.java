package com.natyapp.geladeira.controllers;

import com.natyapp.geladeira.dto.AdminAccessRequestDTO;
import com.natyapp.geladeira.dto.AdminAccessResponseDTO;
import com.natyapp.geladeira.services.AdminAccessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin-access")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AdminAccessController {

    private final AdminAccessService adminAccessService;

    @PostMapping("/authenticate")
    public ResponseEntity<AdminAccessResponseDTO> authenticate(@Valid @RequestBody AdminAccessRequestDTO request) {
        return ResponseEntity.ok(adminAccessService.authenticate(request));
    }
}
