package com.armandocomidas.dto.request;

import java.math.BigDecimal;

public record IngredientRequest(String name, BigDecimal totalStock) {}
