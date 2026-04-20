package com.armandocomidas.dto.request;

import java.util.List;

public record ReserveRequest(List<OrderItemRequest> items) {}
