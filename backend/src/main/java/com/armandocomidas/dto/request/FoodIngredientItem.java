package com.armandocomidas.dto.request;

import java.math.BigDecimal;

public record FoodIngredientItem(Long ingredientId, BigDecimal quantityRequired) {}
