package com.armandocomidas.dto.response;

import com.armandocomidas.entity.Food;

import java.math.BigDecimal;
import java.util.List;

public record FoodResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        boolean active,
        String imageUrl,
        List<FoodIngredientResponse> ingredients
) {
    public static FoodResponse from(Food food) {
        List<FoodIngredientResponse> ingredients = food.getIngredients().stream()
                .map(FoodIngredientResponse::from)
                .toList();
        return new FoodResponse(
                food.getId(),
                food.getName(),
                food.getDescription(),
                food.getPrice(),
                food.isActive(),
                food.getImageUrl(),
                ingredients
        );
    }
}
