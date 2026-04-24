package com.natyapp.geladeira.dto;

import com.natyapp.geladeira.models.Purchase;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseDTO {
    private Long id;
    private Long userId;
    private Long productId;
    private Integer quantity;
    private BigDecimal totalPrice;
    private Purchase.PaymentMethod paymentMethod;
    private Boolean completed;
    private Long createdAt;
}
