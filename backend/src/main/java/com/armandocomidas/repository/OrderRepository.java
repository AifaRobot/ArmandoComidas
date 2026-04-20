package com.armandocomidas.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.armandocomidas.entity.Order;
import com.armandocomidas.entity.OrderStatus;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserId(Long userId);

    List<Order> findByStatusInAndPhone(List<OrderStatus> statuses, String phone);

    List<Order> findByStatusInAndExpiresAtBefore(List<OrderStatus> statuses, Instant now);
}
