package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.response.CategoriaResponse;
import com.postres.postres_tienda.service.CategoriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class CategoriaController {

    private final CategoriaService categoriaService;

    // Buscar todas las categorías
    @GetMapping
    public ResponseEntity<List<CategoriaResponse>> buscarTodas() {
        return ResponseEntity.ok(categoriaService.buscarTodas());
    }

    // Buscar categorías padre
    @GetMapping("/padre")
    public ResponseEntity<List<CategoriaResponse>> buscarCategoriasPadre() {
        return ResponseEntity.ok(categoriaService.buscarCategoriasPadre());
    }

    // Buscar categoría por ID
    @GetMapping("/{id}")
    public ResponseEntity<CategoriaResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(categoriaService.buscarPorId(id));
    }

    // Buscar categoría por nombre
    @GetMapping("/buscar")
    public ResponseEntity<CategoriaResponse> buscarPorNombre(@RequestParam String nombre) {
        return ResponseEntity.ok(categoriaService.buscarPorNombre(nombre));
    }
}
