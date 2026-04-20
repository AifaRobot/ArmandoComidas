package com.armandocomidas.repository;

import com.armandocomidas.entity.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {

    @Query("""
            SELECT f FROM Food f
            WHERE f.active = true
            AND NOT EXISTS (
                SELECT fi FROM FoodIngredient fi
                WHERE fi.food = f
                AND fi.ingredient.totalStock < fi.quantityRequired
            )
            """)
    List<Food> findAvailable();
}
