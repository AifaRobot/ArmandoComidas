package com.armandocomidas.controller;

import com.armandocomidas.dto.request.FoodIngredientItem;
import com.armandocomidas.dto.request.FoodRequest;
import com.armandocomidas.dto.response.FoodResponse;
import com.armandocomidas.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/foods")
@RequiredArgsConstructor
public class FoodController {

    private final FoodService foodService;

    @GetMapping
    public List<FoodResponse> list() {
        return foodService.listAvailable();
    }

    @GetMapping("/admin")
    public List<FoodResponse> listAll() {
        return foodService.listAll();
    }

    @GetMapping("/{id}")
    public FoodResponse get(@PathVariable Long id) {
        return foodService.findById(id);
    }

    @PostMapping
    public ResponseEntity<FoodResponse> create(@RequestBody FoodRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(foodService.create(request));
    }

    @PutMapping("/{id}")
    public FoodResponse update(@PathVariable Long id, @RequestBody FoodRequest request) {
        return foodService.update(id, request);
    }

    @PutMapping("/{id}/ingredients")
    public FoodResponse setIngredients(@PathVariable Long id, @RequestBody List<FoodIngredientItem> items) {
        return foodService.setIngredients(id, items);
    }

    @DeleteMapping("/{id}")
    public FoodResponse delete(@PathVariable Long id) {
        return foodService.delete(id);
    }
}
