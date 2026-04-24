package com.natyapp.geladeira.controllers;

import com.natyapp.geladeira.dto.PurchaseDTO;
import com.natyapp.geladeira.services.PurchaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class PurchaseController {
    private final PurchaseService purchaseService;

    @PostMapping
    public ResponseEntity<PurchaseDTO> createPurchase(@RequestBody PurchaseDTO purchaseDTO) {
        return ResponseEntity.status(HttpStatus.CREATED).body(purchaseService.createPurchase(purchaseDTO));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseDTO> getPurchaseById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.getPurchaseById(id));
    }

    @GetMapping
    public ResponseEntity<List<PurchaseDTO>> getAllPurchases() {
        return ResponseEntity.ok(purchaseService.getAllPurchases());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PurchaseDTO>> getPurchasesByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(purchaseService.getPurchasesByUserId(userId));
    }

    @GetMapping("/logs/all")
    public ResponseEntity<List<PurchaseDTO>> getPurchaseLogs() {
        return ResponseEntity.ok(purchaseService.getPurchaseLogs());
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<PurchaseDTO> completePurchase(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseService.completePurchase(id));
    }
}
