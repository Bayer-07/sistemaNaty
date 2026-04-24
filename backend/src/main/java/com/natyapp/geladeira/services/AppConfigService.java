package com.natyapp.geladeira.services;

import com.natyapp.geladeira.dto.AppConfigDTO;
import com.natyapp.geladeira.models.AppConfig;
import com.natyapp.geladeira.repositories.AppConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
@RequiredArgsConstructor
public class AppConfigService {
    private static final Long CONFIG_ID = 1L;

    private final AppConfigRepository appConfigRepository;
    private final EnvFileService envFileService;

    public AppConfigDTO getConfig() {
        return convertToDTO(getOrCreateConfig());
    }

    public AppConfigDTO updatePixImageUrl(AppConfigDTO appConfigDTO) {
        AppConfig config = getOrCreateConfig();
        config.setPixImageUrl(appConfigDTO.getPixImageUrl());
        return convertToDTO(appConfigRepository.save(config));
    }

    public AppConfigDTO updateCompanyLogoUrl(AppConfigDTO appConfigDTO) {
        AppConfig config = getOrCreateConfig();
        config.setCompanyLogoUrl(appConfigDTO.getCompanyLogoUrl());
        return convertToDTO(appConfigRepository.save(config));
    }

    public AppConfigDTO updatePixSettings(AppConfigDTO appConfigDTO) {
        String pixKey = trimOrEmpty(appConfigDTO.getPixKey());
        String pixMerchantName = trimOrEmpty(appConfigDTO.getPixMerchantName());
        String pixMerchantCity = trimOrEmpty(appConfigDTO.getPixMerchantCity());

        if (pixKey.isEmpty() || pixMerchantName.isEmpty() || pixMerchantCity.isEmpty()) {
            throw new ResponseStatusException(BAD_REQUEST,
                    "Preencha chave Pix, nome do recebedor e cidade para salvar.");
        }

        Map<String, String> updates = new LinkedHashMap<>();
        updates.put("PIX_KEY", pixKey);
        updates.put("PIX_MERCHANT_NAME", pixMerchantName);
        updates.put("PIX_MERCHANT_CITY", pixMerchantCity);
        envFileService.upsertValues(updates);

        return getConfig();
    }

    private AppConfig getOrCreateConfig() {
        return appConfigRepository.findById(CONFIG_ID)
                .orElseGet(() -> appConfigRepository.save(new AppConfig(CONFIG_ID, null, null, null, null, null)));
    }

    private AppConfigDTO convertToDTO(AppConfig config) {
        String pixKey = envFileService.readValue("PIX_KEY").orElse(trimOrEmpty(config.getPixKey()));
        String pixMerchantName = envFileService.readValue("PIX_MERCHANT_NAME").orElse(trimOrEmpty(config.getPixMerchantName()));
        String pixMerchantCity = envFileService.readValue("PIX_MERCHANT_CITY").orElse(trimOrEmpty(config.getPixMerchantCity()));

        return new AppConfigDTO(
                config.getPixImageUrl(),
                config.getCompanyLogoUrl(),
            pixKey,
            pixMerchantName,
            pixMerchantCity
        );
    }

    private String trimOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}