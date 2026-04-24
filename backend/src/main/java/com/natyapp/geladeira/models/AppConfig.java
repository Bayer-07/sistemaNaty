package com.natyapp.geladeira.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "app_config")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AppConfig {
    @Id
    private Long id;

    @Column(name = "pix_image_url", length = 1000)
    private String pixImageUrl;

    @Column(name = "company_logo_url", columnDefinition = "TEXT")
    private String companyLogoUrl;

    @Column(name = "pix_key", length = 255)
    private String pixKey;

    @Column(name = "pix_merchant_name", length = 25)
    private String pixMerchantName;

    @Column(name = "pix_merchant_city", length = 15)
    private String pixMerchantCity;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = 1L;
        }
    }
}