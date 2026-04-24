package com.natyapp.geladeira.repositories;

import com.natyapp.geladeira.models.AppConfig;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppConfigRepository extends JpaRepository<AppConfig, Long> {
}