package com.natyapp.geladeira.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class EnvFileService {
    private static final Pattern KEY_PATTERN = Pattern.compile("^[A-Za-z_][A-Za-z0-9_]*$");

    private final Path envFilePath;

    public EnvFileService(@Value("${app.env-file-path:../.env}") String envFilePath) {
        this.envFilePath = Paths.get(envFilePath).toAbsolutePath().normalize();
    }

    public Optional<String> readValue(String key) {
        return Optional.ofNullable(readValuesInternal().map.get(key));
    }

    public Map<String, String> readValues() {
        return readValuesInternal().map;
    }

    public void upsertValues(Map<String, String> updates) {
        validateKeys(updates);

        ParsedEnv parsedEnv = readValuesInternal();
        Map<String, String> currentValues = parsedEnv.map;
        List<String> lines = new ArrayList<>(parsedEnv.lines);

        for (Map.Entry<String, String> entry : updates.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue() == null ? "" : entry.getValue().trim();
            String line = key + "=" + value;
            boolean replaced = false;

            for (int i = 0; i < lines.size(); i++) {
                if (isEnvEntryForKey(lines.get(i), key)) {
                    lines.set(i, line);
                    replaced = true;
                    break;
                }
            }

            if (!replaced) {
                lines.add(line);
            }

            currentValues.put(key, value);
        }

        try {
            Path parent = envFilePath.getParent();
            if (parent != null) {
                Files.createDirectories(parent);
            }
            Files.write(envFilePath, lines, StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Nao foi possivel atualizar o arquivo .env.");
        }
    }

    private ParsedEnv readValuesInternal() {
        if (!Files.exists(envFilePath)) {
            return new ParsedEnv(new ArrayList<>(), new LinkedHashMap<>());
        }

        try {
            List<String> lines = Files.readAllLines(envFilePath, StandardCharsets.UTF_8);
            Map<String, String> values = new LinkedHashMap<>();

            for (String line : lines) {
                String trimmed = line.trim();
                if (trimmed.isEmpty() || trimmed.startsWith("#") || !trimmed.contains("=")) {
                    continue;
                }

                int separatorIndex = trimmed.indexOf('=');
                String key = trimmed.substring(0, separatorIndex).trim();
                String value = trimmed.substring(separatorIndex + 1).trim();
                values.put(key, value);
            }

            return new ParsedEnv(lines, values);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Nao foi possivel ler o arquivo .env.");
        }
    }

    private boolean isEnvEntryForKey(String line, String key) {
        String trimmed = line.trim();
        if (trimmed.isEmpty() || trimmed.startsWith("#") || !trimmed.contains("=")) {
            return false;
        }

        int separatorIndex = trimmed.indexOf('=');
        String existingKey = trimmed.substring(0, separatorIndex).trim();
        return existingKey.equals(key);
    }

    private void validateKeys(Map<String, String> updates) {
        for (String key : updates.keySet()) {
            if (!KEY_PATTERN.matcher(key).matches()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Chave invalida para atualizacao do .env: " + key);
            }
        }
    }

    private record ParsedEnv(List<String> lines, Map<String, String> map) {}
}
