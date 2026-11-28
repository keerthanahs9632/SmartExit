package com.smartexit.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Service
public class QRCodeService {

    private static final String CHARACTERS =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final SecureRandom RANDOM =
            new SecureRandom();

    public String generateQRToken() {

        StringBuilder token =
                new StringBuilder("SX");

        for (int i = 0; i < 6; i++) {

            token.append(
                    CHARACTERS.charAt(
                            RANDOM.nextInt(
                                    CHARACTERS.length()
                            )
                    )
            );

        }

        return token.toString();
    }


    public String generateQRCodeImage(String qrToken)
            throws WriterException, IOException {

        QRCodeWriter qrCodeWriter =
                new QRCodeWriter();

        Map<EncodeHintType, Object> hints =
                new HashMap<>();

        // Important for camera scanning
        hints.put(
                EncodeHintType.CHARACTER_SET,
                "UTF-8"
        );

        // Keep a proper white border around QR
        hints.put(
                EncodeHintType.MARGIN,
                4
        );

        BitMatrix bitMatrix =
                qrCodeWriter.encode(
                        qrToken,
                        BarcodeFormat.QR_CODE,
                        400,
                        400,
                        hints
                );

        ByteArrayOutputStream outputStream =
                new ByteArrayOutputStream();

        MatrixToImageWriter.writeToStream(
                bitMatrix,
                "PNG",
                outputStream
        );

        byte[] qrCodeBytes =
                outputStream.toByteArray();

        return Base64.getEncoder()
                .encodeToString(qrCodeBytes);
    }
}