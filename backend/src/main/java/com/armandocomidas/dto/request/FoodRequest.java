package com.armandocomidas.dto.request;

import java.math.BigDecimal;

public record FoodRequest(String name, String description, BigDecimal price, Boolean active, String imageUrl) {}
