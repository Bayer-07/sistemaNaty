package com.natyapp.geladeira.controllers;

import com.natyapp.geladeira.dto.AppConfigDTO;
import com.natyapp.geladeira.services.AppConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app-config")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AppConfigController {
    private final AppConfigService appConfigService;

    @GetMapping
    public ResponseEntity<AppConfigDTO> getConfig() {
        return ResponseEntity.ok(appConfigService.getConfig());
    }

    @PutMapping("/pix-image-url")
    public ResponseEntity<AppConfigDTO> updatePixImageUrl(@RequestBody AppConfigDTO appConfigDTO) {
        return ResponseEntity.ok(appConfigService.updatePixImageUrl(appConfigDTO));
    }

    @PutMapping("/company-logo-url")
    public ResponseEntity<AppConfigDTO> updateCompanyLogoUrl(@RequestBody AppConfigDTO appConfigDTO) {
        return ResponseEntity.ok(appConfigService.updateCompanyLogoUrl(appConfigDTO));
    }

    @PutMapping("/pix-settings")
    public ResponseEntity<AppConfigDTO> updatePixSettings(@RequestBody AppConfigDTO appConfigDTO) {
        return ResponseEntity.ok(appConfigService.updatePixSettings(appConfigDTO));
    }
}