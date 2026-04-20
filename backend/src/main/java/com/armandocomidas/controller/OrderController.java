package com.armandocomidas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.armandocomidas.dto.request.ReserveRequest;
import com.armandocomidas.dto.request.WebhookRequest;
import com.armandocomidas.dto.response.OrderResponse;
import com.armandocomidas.dto.response.PaymentResponse;
import com.armandocomidas.service.OrderService;
import com.armandocomidas.service.PaymentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final PaymentService paymentService;

    @PostMapping("/reserve")
    public ResponseEntity<OrderResponse> reserve(@RequestBody ReserveRequest request,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.reserve(request, auth.getName()));
    }

    @GetMapping
    public List<OrderResponse> list(Authentication auth) {
        return orderService.listOrders(auth.getName());
    }

    @PostMapping("/{id}/pay")
    public PaymentResponse pay(@PathVariable Long id, Authentication auth) {
        return paymentService.pay(id, auth.getName());
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(@RequestBody WebhookRequest request) {
        paymentService.handleWebhook(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/cancel")
    public OrderResponse cancel(@PathVariable Long id, Authentication auth) {
        return orderService.cancel(id, auth.getName());
    }

    @PostMapping("/{id}/confirm")
    public OrderResponse confirm(@PathVariable Long id) {
        return orderService.confirm(id);
    }
}
