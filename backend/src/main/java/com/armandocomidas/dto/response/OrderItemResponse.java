package com.armandocomidas.dto.response;

import com.armandocomidas.entity.OrderItem;

public record OrderItemResponse(Long foodId, String foodName, int quantity) {

    public static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(
                item.getFood().getId(),
                item.getFood().getName(),
                item.getQuantity()
        );
    }
}
