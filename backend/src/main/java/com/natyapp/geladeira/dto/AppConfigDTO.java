package com.natyapp.geladeira.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AppConfigDTO {
    private String pixImageUrl;
    private String companyLogoUrl;
    private String pixKey;
    private String pixMerchantName;
    private String pixMerchantCity;
}