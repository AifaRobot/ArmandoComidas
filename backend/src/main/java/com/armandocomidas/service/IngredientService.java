package com.armandocomidas.service;

import com.armandocomidas.dto.request.IngredientRequest;
import com.armandocomidas.dto.response.IngredientResponse;

import java.util.List;

public interface IngredientService {
    List<IngredientResponse> listAll();
    IngredientResponse findById(Long id);
    IngredientResponse create(IngredientRequest request);
    IngredientResponse update(Long id, IngredientRequest request);
    void delete(Long id);
}
