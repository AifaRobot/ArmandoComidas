package com.armandocomidas.dto.request;

import java.util.List;

public record AutomationOrderRequest(String customerPhone, List<OrderItemRequest> items) {}
