package com.armandocomidas.scheduler;

import com.armandocomidas.entity.Order;
import com.armandocomidas.entity.OrderStatus;
import com.armandocomidas.repository.OrderRepository;
import com.armandocomidas.service.impl.OrderServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderExpirationScheduler {

    private final OrderRepository orderRepository;
    private final OrderServiceImpl orderService;

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void expireOrders() {
        List<Order> expired = orderRepository.findByStatusInAndExpiresAtBefore(
                List.of(OrderStatus.RESERVED, OrderStatus.PAID),
                Instant.now()
        );

        if (expired.isEmpty()) return;

        for (Order order : expired) {
            orderService.restoreStock(order);
            order.setStatus(OrderStatus.EXPIRED);
        }

        orderRepository.saveAll(expired);
        log.info("Expired {} order(s)", expired.size());
    }
}
