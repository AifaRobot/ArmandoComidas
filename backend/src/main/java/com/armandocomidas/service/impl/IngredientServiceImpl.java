package com.armandocomidas.service.impl;

import com.armandocomidas.dto.request.IngredientRequest;
import com.armandocomidas.dto.response.IngredientResponse;
import com.armandocomidas.entity.Ingredient;
import com.armandocomidas.exception.IngredientNotFoundException;
import com.armandocomidas.repository.FoodIngredientRepository;
import com.armandocomidas.repository.IngredientRepository;
import com.armandocomidas.service.IngredientService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class IngredientServiceImpl implements IngredientService {

    private final IngredientRepository ingredientRepository;
    private final FoodIngredientRepository foodIngredientRepository;

    @Override
    public List<IngredientResponse> listAll() {
        return ingredientRepository.findAll().stream()
                .map(IngredientResponse::from)
                .toList();
    }

    @Override
    public IngredientResponse findById(Long id) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new IngredientNotFoundException(id));
        return IngredientResponse.from(ingredient);
    }

    @Override
    public IngredientResponse create(IngredientRequest request) {
        if (ingredientRepository.existsByName(request.name())) {
            throw new IllegalArgumentException("Ingredient already exists: " + request.name());
        }
        Ingredient ingredient = new Ingredient();
        ingredient.setName(request.name());
        ingredient.setTotalStock(request.totalStock());
        return IngredientResponse.from(ingredientRepository.save(ingredient));
    }

    @Override
    public IngredientResponse update(Long id, IngredientRequest request) {
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new IngredientNotFoundException(id));
        ingredient.setName(request.name());
        ingredient.setTotalStock(request.totalStock());
        return IngredientResponse.from(ingredientRepository.save(ingredient));
    }

    @Override
    public void delete(Long id) {
        if (!ingredientRepository.existsById(id)) {
            throw new IngredientNotFoundException(id);
        }
        if (foodIngredientRepository.existsByIngredientId(id)) {
            throw new IllegalArgumentException(
                    "The ingredient cannot be removed because it is assigned to one or more dishes.");
        }
        ingredientRepository.deleteById(id);
    }
}
