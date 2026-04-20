package com.armandocomidas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.armandocomidas.config.BotUserInitializer;
import com.armandocomidas.dto.request.AutomationOrderRequest;
import com.armandocomidas.dto.response.AutomationOrderResponse;
import com.armandocomidas.dto.response.OrderResponse;
import com.armandocomidas.dto.response.PaymentResponse;
import com.armandocomidas.service.OrderService;
import com.armandocomidas.service.PaymentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/automation")
@RequiredArgsConstructor
public class AutomationController {

    private final OrderService orderService;
    private final PaymentService paymentService;

    @PostMapping("/orders")
    public ResponseEntity<AutomationOrderResponse> createOrder(@RequestBody AutomationOrderRequest request) {
        OrderResponse order = orderService.reserveForAutomation(request);
        PaymentResponse payment = paymentService.pay(order.id(), BotUserInitializer.BOT_EMAIL);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AutomationOrderResponse(order.id(), payment.checkoutUrl()));
    }

    @PostMapping("/orders/{phone}/cancel")
    public ResponseEntity<List<OrderResponse>> cancelOrder(@PathVariable String phone) {
        List<OrderResponse> orders = orderService.cancelByPhone(phone);
        return ResponseEntity.status(HttpStatus.OK).body(orders);
    }
}
