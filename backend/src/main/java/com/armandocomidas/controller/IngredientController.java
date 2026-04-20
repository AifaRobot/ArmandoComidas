package com.armandocomidas.controller;

import com.armandocomidas.dto.request.IngredientRequest;
import com.armandocomidas.dto.response.IngredientResponse;
import com.armandocomidas.service.IngredientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ingredients")
@RequiredArgsConstructor
public class IngredientController {

    private final IngredientService ingredientService;

    @GetMapping
    public List<IngredientResponse> list() {
        return ingredientService.listAll();
    }

    @GetMapping("/{id}")
    public IngredientResponse get(@PathVariable Long id) {
        return ingredientService.findById(id);
    }

    @PostMapping
    public ResponseEntity<IngredientResponse> create(@RequestBody IngredientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ingredientService.create(request));
    }

    @PutMapping("/{id}")
    public IngredientResponse update(@PathVariable Long id, @RequestBody IngredientRequest request) {
        return ingredientService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ingredientService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
