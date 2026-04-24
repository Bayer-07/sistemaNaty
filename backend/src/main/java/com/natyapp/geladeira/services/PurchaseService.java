package com.natyapp.geladeira.services;

import com.natyapp.geladeira.models.Purchase;
import com.natyapp.geladeira.models.User;
import com.natyapp.geladeira.models.Product;
import com.natyapp.geladeira.repositories.PurchaseRepository;
import com.natyapp.geladeira.repositories.UserRepository;
import com.natyapp.geladeira.repositories.ProductRepository;
import com.natyapp.geladeira.dto.PurchaseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseService {
    private final PurchaseRepository purchaseRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public PurchaseDTO createPurchase(PurchaseDTO purchaseDTO) {
        User user = userRepository.findById(purchaseDTO.getUserId())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        Product product = productRepository.findById(purchaseDTO.getProductId())
                .orElseThrow(() -> new RuntimeException("Produto não encontrado"));
        
        if (product.getQuantity() < purchaseDTO.getQuantity()) {
            throw new RuntimeException("Quantidade insuficiente em estoque");
        }
        
        Purchase purchase = new Purchase();
        purchase.setUser(user);
        purchase.setProduct(product);
        purchase.setQuantity(purchaseDTO.getQuantity());
        purchase.setTotalPrice(purchaseDTO.getTotalPrice());
        purchase.setPaymentMethod(purchaseDTO.getPaymentMethod());
        purchase.setCompleted(false);
        
        Purchase savedPurchase = purchaseRepository.save(purchase);
        return convertToDTO(savedPurchase);
    }

    public PurchaseDTO getPurchaseById(Long id) {
        Purchase purchase = purchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra não encontrada"));
        return convertToDTO(purchase);
    }

    public List<PurchaseDTO> getAllPurchases() {
        return purchaseRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<PurchaseDTO> getPurchasesByUserId(Long userId) {
        return purchaseRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<PurchaseDTO> getPurchaseLogs() {
        return purchaseRepository.findByCompletedTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public PurchaseDTO completePurchase(Long id) {
        Purchase purchase = purchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra não encontrada"));

        if (Boolean.TRUE.equals(purchase.getCompleted())) {
            return convertToDTO(purchase);
        }
        
        // Reduz o estoque do produto
        Product product = purchase.getProduct();
        product.setQuantity(product.getQuantity() - purchase.getQuantity());
        productRepository.save(product);
        
        // Marca a compra como concluída
        purchase.setCompleted(true);
        Purchase completedPurchase = purchaseRepository.save(purchase);
        
        return convertToDTO(completedPurchase);
    }

    private PurchaseDTO convertToDTO(Purchase purchase) {
        return new PurchaseDTO(
                purchase.getId(),
                purchase.getUser().getId(),
                purchase.getProduct().getId(),
                purchase.getQuantity(),
                purchase.getTotalPrice(),
                purchase.getPaymentMethod(),
                purchase.getCompleted(),
                purchase.getCreatedAt()
        );
    }
}
