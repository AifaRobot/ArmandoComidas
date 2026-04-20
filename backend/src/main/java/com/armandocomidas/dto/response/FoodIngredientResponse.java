package com.armandocomidas.dto.response;

import com.armandocomidas.entity.FoodIngredient;

import java.math.BigDecimal;

public record FoodIngredientResponse(Long ingredientId, String ingredientName, BigDecimal quantityRequired) {

    public static FoodIngredientResponse from(FoodIngredient fi) {
        return new FoodIngredientResponse(
                fi.getIngredient().getId(),
                fi.getIngredient().getName(),
                fi.getQuantityRequired()
        );
    }
}
