package com.natyapp.geladeira.controllers;

import com.natyapp.geladeira.dto.PixQrRequestDTO;
import com.natyapp.geladeira.dto.PixQrResponseDTO;
import com.natyapp.geladeira.services.PixService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pix")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class PixController {
    private final PixService pixService;

    @PostMapping("/generate")
    public ResponseEntity<PixQrResponseDTO> generateDynamicQr(@Valid @RequestBody PixQrRequestDTO request) {
        return ResponseEntity.ok(pixService.generateDynamicQr(request));
    }
}
