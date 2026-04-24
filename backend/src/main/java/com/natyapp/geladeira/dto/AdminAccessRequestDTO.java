package com.natyapp.geladeira.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminAccessRequestDTO {
    @NotBlank(message = "A senha e obrigatoria")
    private String password;
}
