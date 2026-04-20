package com.armandocomidas.dto.request;

public record WebhookRequest(String type, WebhookData data) {

    public record WebhookData(String id) {}
}
