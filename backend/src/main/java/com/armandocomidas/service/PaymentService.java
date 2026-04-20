package com.armandocomidas.service;

import com.armandocomidas.dto.request.WebhookRequest;
import com.armandocomidas.dto.response.PaymentResponse;

public interface PaymentService {
    PaymentResponse pay(Long orderId, String userEmail);
    void handleWebhook(WebhookRequest request);
}
