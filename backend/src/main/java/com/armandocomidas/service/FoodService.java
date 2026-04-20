package com.armandocomidas.service;

import com.armandocomidas.dto.request.FoodIngredientItem;
import com.armandocomidas.dto.request.FoodRequest;
import com.armandocomidas.dto.response.FoodResponse;

import java.util.List;

public interface FoodService {
    List<FoodResponse> listAvailable();
    List<FoodResponse> listAll();
    FoodResponse findById(Long id);
    FoodResponse create(FoodRequest request);
    FoodResponse update(Long id, FoodRequest request);
    FoodResponse setIngredients(Long id, List<FoodIngredientItem> items);
    FoodResponse delete(Long id);
}
