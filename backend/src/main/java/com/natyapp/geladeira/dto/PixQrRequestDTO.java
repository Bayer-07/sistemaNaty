package com.natyapp.geladeira.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PixQrRequestDTO {
    @NotNull(message = "O valor e obrigatorio")
    @DecimalMin(value = "0.01", inclusive = true, message = "O valor deve ser maior que zero")
    @Digits(integer = 10, fraction = 2, message = "O valor deve ter no maximo 2 casas decimais")
    private BigDecimal amount;

    @Size(max = 72, message = "A descricao deve ter no maximo 72 caracteres")
    private String description;

    @Size(max = 25, message = "O txid deve ter no maximo 25 caracteres")
    private String txid;
}
