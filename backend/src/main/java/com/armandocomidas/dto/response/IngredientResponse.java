package com.armandocomidas.dto.response;

import com.armandocomidas.entity.Ingredient;

import java.math.BigDecimal;

public record IngredientResponse(Long id, String name, BigDecimal totalStock) {

    public static IngredientResponse from(Ingredient ingredient) {
        return new IngredientResponse(
                ingredient.getId(),
                ingredient.getName(),
                ingredient.getTotalStock()
        );
    }
}
