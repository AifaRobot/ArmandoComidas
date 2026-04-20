package com.armandocomidas.service;

import java.util.List;

import com.armandocomidas.dto.request.AutomationOrderRequest;
import com.armandocomidas.dto.request.ReserveRequest;
import com.armandocomidas.dto.response.OrderResponse;

public interface OrderService {
    OrderResponse reserve(ReserveRequest request, String userEmail);

    OrderResponse reserveForAutomation(AutomationOrderRequest request);

    List<OrderResponse> listOrders(String userEmail);

    OrderResponse cancel(Long orderId, String userEmail);

    OrderResponse confirm(Long orderId);

    List<OrderResponse> cancelByPhone(String phone);
}
