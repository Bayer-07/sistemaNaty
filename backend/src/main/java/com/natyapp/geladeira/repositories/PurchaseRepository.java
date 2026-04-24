package com.natyapp.geladeira.repositories;

import com.natyapp.geladeira.models.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByUserId(Long userId);
    List<Purchase> findByCompletedTrue();
    List<Purchase> findByCompletedTrueOrderByCreatedAtDesc();
    boolean existsByProductId(Long productId);
}
