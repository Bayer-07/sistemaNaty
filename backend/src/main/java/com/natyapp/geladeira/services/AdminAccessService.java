package com.natyapp.geladeira.services;

import com.natyapp.geladeira.dto.AdminAccessRequestDTO;
import com.natyapp.geladeira.dto.AdminAccessResponseDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAccessService {

    @Value("${admin.access.password:}")
    private String adminAccessPassword;

    public AdminAccessResponseDTO authenticate(AdminAccessRequestDTO request) {
        String configuredPassword = adminAccessPassword == null ? "" : adminAccessPassword.trim();
        if (configuredPassword.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Senha de admin nao configurada no ambiente.");
        }

        if (!configuredPassword.equals(request.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Senha de admin incorreta.");
        }

        return new AdminAccessResponseDTO(true);
    }
}
