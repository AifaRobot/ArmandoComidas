package com.armandocomidas.repository;

import com.armandocomidas.entity.FoodIngredient;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FoodIngredientRepository extends JpaRepository<FoodIngredient, Long> {
    boolean existsByIngredientId(Long ingredientId);
}
