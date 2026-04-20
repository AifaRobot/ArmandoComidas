package com.armandocomidas.service.impl;

import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.resources.payment.Payment;
import com.mercadopago.resources.preference.Preference;
import com.armandocomidas.dto.request.WebhookRequest;
import com.armandocomidas.dto.response.PaymentResponse;
import com.armandocomidas.entity.Order;
import com.armandocomidas.entity.OrderStatus;
import com.armandocomidas.entity.Role;
import com.armandocomidas.entity.User;
import com.armandocomidas.exception.OrderNotFoundException;
import com.armandocomidas.repository.OrderRepository;
import com.armandocomidas.repository.UserRepository;
import com.armandocomidas.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PreferenceClient preferenceClient;
    private final PaymentClient paymentClient;

    @Value("${app.webhook-url}")
    private String webhookUrl;

    @Override
    @Transactional
    public PaymentResponse pay(Long orderId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException(userEmail));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (user.getRole() != Role.ADMIN && !order.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to pay this order");
        }
        if (order.getStatus() != OrderStatus.RESERVED) {
            throw new IllegalStateException("Only RESERVED orders can be paid. Current status: " + order.getStatus());
        }

        try {
            List<PreferenceItemRequest> items = order.getItems().stream()
                    .map(item -> PreferenceItemRequest.builder()
                            .title(item.getFood().getName())
                            .quantity(item.getQuantity())
                            .unitPrice(item.getFood().getPrice())
                            .build())
                    .toList();

            PreferenceRequest preferenceRequest = PreferenceRequest.builder()
                    .items(items)
                    .externalReference(String.valueOf(order.getId()))
                    .notificationUrl(webhookUrl + "/api/orders/webhook")
                    .build();

            Preference preference = preferenceClient.create(preferenceRequest);
            return new PaymentResponse(preference.getInitPoint());

        } catch (Exception e) {
            log.error("Error creating MercadoPago preference for order {}: {}", orderId, e.getMessage(), e);
            throw new RuntimeException("Payment processing failed. Please try again.");
        }
    }

    @Override
    @Transactional
    public void handleWebhook(WebhookRequest request) {
        if (!"payment".equals(request.type()) || request.data() == null) {
            return;
        }

        try {
            Long paymentId = Long.parseLong(request.data().id());
            Payment payment = paymentClient.get(paymentId);

            if (!"approved".equals(payment.getStatus())) {
                return;
            }

            Long orderId = Long.parseLong(payment.getExternalReference());
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new OrderNotFoundException(orderId));

            if (order.getStatus() == OrderStatus.RESERVED) {
                order.setStatus(OrderStatus.PAID);
                orderRepository.save(order);
                log.info("Order {} marked as PAID via MercadoPago payment {}", orderId, paymentId);
            }

        } catch (Exception e) {
            log.error("Error processing webhook: {}", e.getMessage());
        }
    }
}
