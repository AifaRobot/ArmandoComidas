package com.armandocomidas.service.impl;

import com.armandocomidas.dto.request.FoodIngredientItem;
import com.armandocomidas.dto.request.FoodRequest;
import com.armandocomidas.dto.response.FoodResponse;
import com.armandocomidas.entity.Food;
import com.armandocomidas.entity.FoodIngredient;
import com.armandocomidas.entity.Ingredient;
import com.armandocomidas.exception.FoodNotFoundException;
import com.armandocomidas.exception.IngredientNotFoundException;
import com.armandocomidas.repository.FoodRepository;
import com.armandocomidas.repository.IngredientRepository;
import com.armandocomidas.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodServiceImpl implements FoodService {

    private final FoodRepository foodRepository;
    private final IngredientRepository ingredientRepository;

    @Override
    public List<FoodResponse> listAvailable() {
        return foodRepository.findAvailable().stream()
                .map(FoodResponse::from)
                .toList();
    }

    @Override
    public List<FoodResponse> listAll() {
        return foodRepository.findAll().stream()
                .map(FoodResponse::from)
                .toList();
    }

    @Override
    public FoodResponse findById(Long id) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(id));
        return FoodResponse.from(food);
    }

    @Override
    public FoodResponse create(FoodRequest request) {
        Food food = new Food();
        food.setName(request.name());
        food.setDescription(request.description());
        food.setPrice(request.price());
        food.setImageUrl(request.imageUrl());
        return FoodResponse.from(foodRepository.save(food));
    }

    @Override
    public FoodResponse update(Long id, FoodRequest request) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(id));
        food.setName(request.name());
        food.setDescription(request.description());
        food.setPrice(request.price());
        if (request.active() != null)
            food.setActive(request.active());
        if (request.imageUrl() != null)
            food.setImageUrl(request.imageUrl());
        return FoodResponse.from(foodRepository.save(food));
    }

    @Override
    @Transactional
    public FoodResponse setIngredients(Long id, List<FoodIngredientItem> items) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(id));

        food.getIngredients().clear();

        for (FoodIngredientItem item : items) {
            Ingredient ingredient = ingredientRepository.findById(item.ingredientId())
                    .orElseThrow(() -> new IngredientNotFoundException(item.ingredientId()));
            FoodIngredient fi = new FoodIngredient();
            fi.setFood(food);
            fi.setIngredient(ingredient);
            fi.setQuantityRequired(item.quantityRequired());
            food.getIngredients().add(fi);
        }

        return FoodResponse.from(foodRepository.save(food));
    }

    @Override
    public FoodResponse delete(Long id) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new FoodNotFoundException(id));
        food.setActive(false);
        return FoodResponse.from(foodRepository.save(food));
    }
}
