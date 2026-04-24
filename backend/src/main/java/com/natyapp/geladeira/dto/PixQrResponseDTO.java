package com.natyapp.geladeira.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PixQrResponseDTO {
    private String payload;
    private String qrCodeBase64;
    private String amount;
    private String txid;
}
