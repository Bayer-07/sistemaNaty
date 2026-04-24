package com.natyapp.geladeira.services;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.natyapp.geladeira.dto.PixQrRequestDTO;
import com.natyapp.geladeira.dto.PixQrResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Base64;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class PixService {
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^A-Z0-9 ]");
    private static final Pattern MULTIPLE_SPACES = Pattern.compile("\\s+");

    private final EnvFileService envFileService;

    public PixQrResponseDTO generateDynamicQr(PixQrRequestDTO request) {
        BigDecimal normalizedAmount = normalizeAmount(request.getAmount());

        String pixKey = trimOrEmpty(envFileService.readValue("PIX_KEY").orElse(""));
        String merchantName = normalizeMerchantName(envFileService.readValue("PIX_MERCHANT_NAME").orElse(""));
        String merchantCity = normalizeMerchantCity(envFileService.readValue("PIX_MERCHANT_CITY").orElse(""));

        if (pixKey.isEmpty() || merchantName.isEmpty() || merchantCity.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Dados Pix incompletos no ambiente. Configure PIX_KEY, PIX_MERCHANT_NAME e PIX_MERCHANT_CITY no .env.");
        }

        String txid = normalizeTxid(request.getTxid());
        String payload = buildPayload(
                pixKey,
                normalizedAmount.setScale(2, RoundingMode.HALF_UP).toPlainString(),
                trimOrEmpty(request.getDescription()),
                merchantName,
                merchantCity,
                txid
        );

        return new PixQrResponseDTO(
                payload,
                generateQrCodeBase64(payload),
                normalizedAmount.setScale(2, RoundingMode.HALF_UP).toPlainString(),
                txid
        );
    }

    private BigDecimal normalizeAmount(BigDecimal amount) {
        if (amount == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O valor e obrigatorio.");
        }

        BigDecimal normalized = amount.setScale(2, RoundingMode.HALF_UP);
        if (normalized.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O valor deve ser maior que zero.");
        }
        return normalized;
    }

    private String buildPayload(
            String pixKey,
            String amount,
            String description,
            String merchantName,
            String merchantCity,
            String txid
    ) {
        StringBuilder payload = new StringBuilder();

        payload.append(field("00", "01"));

        StringBuilder merchantAccount = new StringBuilder();
        merchantAccount.append(field("00", "br.gov.bcb.pix"));
        merchantAccount.append(field("01", pixKey));
        if (!description.isEmpty()) {
            merchantAccount.append(field("02", description.length() > 72 ? description.substring(0, 72) : description));
        }
        payload.append(field("26", merchantAccount.toString()));

        payload.append(field("52", "0000"));
        payload.append(field("53", "986"));
        payload.append(field("54", amount));
        payload.append(field("58", "BR"));
        payload.append(field("59", merchantName));
        payload.append(field("60", merchantCity));

        String additionalData = field("05", txid);
        payload.append(field("62", additionalData));

        String payloadWithoutCrc = payload + "6304";
        String crc = calculateCrc16(payloadWithoutCrc);

        return payloadWithoutCrc + crc;
    }

    private String field(String id, String value) {
        byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
        return id + String.format(Locale.ROOT, "%02d", bytes.length) + value;
    }

    private String calculateCrc16(String payload) {
        int polynomial = 0x1021;
        int result = 0xFFFF;

        for (byte b : payload.getBytes(StandardCharsets.UTF_8)) {
            result ^= (b & 0xFF) << 8;
            for (int i = 0; i < 8; i++) {
                if ((result & 0x8000) != 0) {
                    result = (result << 1) ^ polynomial;
                } else {
                    result <<= 1;
                }
                result &= 0xFFFF;
            }
        }

        return String.format(Locale.ROOT, "%04X", result);
    }

    private String generateQrCodeBase64(String payload) {
        try {
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            hints.put(EncodeHintType.MARGIN, 1);

            BitMatrix bitMatrix = qrCodeWriter.encode(payload, BarcodeFormat.QR_CODE, 360, 360, hints);

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);
            return Base64.getEncoder().encodeToString(outputStream.toByteArray());
        } catch (WriterException | java.io.IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Nao foi possivel gerar a imagem do QR Code Pix.");
        }
    }

    private String normalizeTxid(String providedTxid) {
        String raw = trimOrEmpty(providedTxid);
        String txid = raw.isEmpty()
                ? ("TX" + UUID.randomUUID().toString().replace("-", "").substring(0, 23)).toUpperCase(Locale.ROOT)
                : raw.toUpperCase(Locale.ROOT);

        txid = NON_ALPHANUMERIC.matcher(txid).replaceAll("");
        txid = txid.length() > 25 ? txid.substring(0, 25) : txid;

        if (txid.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O txid informado e invalido.");
        }

        return txid;
    }

    private String normalizeMerchantName(String value) {
        String cleaned = normalizeText(value, 25);
        return cleaned;
    }

    private String normalizeMerchantCity(String value) {
        String cleaned = normalizeText(value, 15);
        return cleaned;
    }

    private String normalizeText(String value, int maxLength) {
        String base = trimOrEmpty(value);
        if (base.isEmpty()) {
            return "";
        }

        String normalized = Normalizer.normalize(base, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toUpperCase(Locale.ROOT);
        normalized = NON_ALPHANUMERIC.matcher(normalized).replaceAll(" ");
        normalized = MULTIPLE_SPACES.matcher(normalized).replaceAll(" ").trim();

        if (normalized.length() > maxLength) {
            normalized = normalized.substring(0, maxLength).trim();
        }

        return normalized;
    }

    private String trimOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
