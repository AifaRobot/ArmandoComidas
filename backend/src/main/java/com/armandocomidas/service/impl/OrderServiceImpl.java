package com.armandocomidas.service.impl;

import java.math.BigDecimal;
import org.springframework.security.access.AccessDeniedException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.armandocomidas.config.BotUserInitializer;
import com.armandocomidas.dto.request.AutomationOrderRequest;
import com.armandocomidas.dto.request.OrderItemRequest;
import com.armandocomidas.dto.request.ReserveRequest;
import com.armandocomidas.dto.response.OrderResponse;
import com.armandocomidas.entity.Food;
import com.armandocomidas.entity.FoodIngredient;
import com.armandocomidas.entity.Order;
import com.armandocomidas.entity.OrderItem;
import com.armandocomidas.entity.OrderStatus;
import com.armandocomidas.entity.Role;
import com.armandocomidas.entity.User;
import com.armandocomidas.exception.FoodNotFoundException;
import com.armandocomidas.exception.InsufficientStockException;
import com.armandocomidas.exception.OrderNotFoundException;
import com.armandocomidas.exception.OrdersPhoneNotFoundException;
import com.armandocomidas.repository.FoodRepository;
import com.armandocomidas.repository.OrderRepository;
import com.armandocomidas.repository.UserRepository;
import com.armandocomidas.service.OrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final FoodRepository foodRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public OrderResponse reserve(ReserveRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException(userEmail));
        Order order = buildOrder(user, null, request.items());
        return OrderResponse.from(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse reserveForAutomation(AutomationOrderRequest request) {
        User bot = userRepository.findByEmail(BotUserInitializer.BOT_EMAIL)
                .orElseThrow(() -> new UsernameNotFoundException(BotUserInitializer.BOT_EMAIL));
        Order order = buildOrder(bot, request.customerPhone(), request.items());
        return OrderResponse.from(orderRepository.save(order));
    }

    private Order buildOrder(User user, String phone, List<OrderItemRequest> itemRequests) {
        Order order = new Order();
        order.setUser(user);
        order.setPhone(phone);
        order.setStatus(OrderStatus.RESERVED);
        order.setExpiresAt(Instant.now().plus(50, ChronoUnit.MINUTES));

        for (OrderItemRequest itemRequest : itemRequests) {
            Food food = foodRepository.findById(itemRequest.foodId())
                    .orElseThrow(() -> new FoodNotFoundException(itemRequest.foodId()));

            for (FoodIngredient fi : food.getIngredients()) {
                BigDecimal required = fi.getQuantityRequired()
                        .multiply(BigDecimal.valueOf(itemRequest.quantity()));
                if (fi.getIngredient().getTotalStock().compareTo(required) < 0) {
                    throw new InsufficientStockException(fi.getIngredient().getName());
                }
            }

            for (FoodIngredient fi : food.getIngredients()) {
                BigDecimal deduct = fi.getQuantityRequired()
                        .multiply(BigDecimal.valueOf(itemRequest.quantity()));
                fi.getIngredient().setTotalStock(
                        fi.getIngredient().getTotalStock().subtract(deduct));
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setFood(food);
            orderItem.setQuantity(itemRequest.quantity());
            order.getItems().add(orderItem);
        }

        return order;
    }

    @Override
    public List<OrderResponse> listOrders(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException(userEmail));

        List<Order> orders = user.getRole() == Role.ADMIN
                ? orderRepository.findAll()
                : orderRepository.findByUserId(user.getId());

        return orders.stream().map(OrderResponse::from).toList();
    }

    @Override
    @Transactional
    public OrderResponse cancel(Long orderId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException(userEmail));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (user.getRole() != Role.ADMIN && !order.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to cancel this order");
        }
        if (order.getStatus() != OrderStatus.RESERVED && order.getStatus() != OrderStatus.PAID) {
            throw new IllegalStateException("Cannot cancel order with status: " + order.getStatus());
        }

        restoreStock(order);
        order.setStatus(OrderStatus.CANCELLED);
        return OrderResponse.from(orderRepository.save(order));
    }

    @Override
    @Transactional
    public List<OrderResponse> cancelByPhone(String phone) {
        List<Order> orders = orderRepository.findByStatusInAndPhone(List.of(OrderStatus.RESERVED, OrderStatus.PAID),
                phone);

        if (orders.isEmpty()) {
            throw new OrdersPhoneNotFoundException();
        }

        for (Order order : orders) {
            restoreStock(order);
            order.setStatus(OrderStatus.CANCELLED);
        }

        return orderRepository.saveAll(orders).stream().map(OrderResponse::from).toList();
    }

    @Override
    @Transactional
    public OrderResponse confirm(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
        if (order.getStatus() != OrderStatus.PAID && order.getStatus() != OrderStatus.RESERVED) {
            throw new IllegalStateException("Cannot confirm order with status: " + order.getStatus());
        }
        order.setStatus(OrderStatus.CONFIRMED);
        return OrderResponse.from(orderRepository.save(order));
    }

    public void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            for (FoodIngredient fi : item.getFood().getIngredients()) {
                BigDecimal restore = fi.getQuantityRequired()
                        .multiply(BigDecimal.valueOf(item.getQuantity()));
                fi.getIngredient().setTotalStock(
                        fi.getIngredient().getTotalStock().add(restore));
            }
        }
    }
}
