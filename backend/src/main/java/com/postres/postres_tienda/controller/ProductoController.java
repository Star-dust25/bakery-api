package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.ProductoRequest;
import com.postres.postres_tienda.dto.response.ProductoResponse;
import com.postres.postres_tienda.service.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class ProductoController {

    private final ProductoService productoService;

    // Buscar todos los productos
    @GetMapping
    public ResponseEntity<List<ProductoResponse>> buscarTodos() {
        return ResponseEntity.ok(productoService.buscarTodos());
    }

    // Buscar producto por ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductoResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(productoService.buscarPorId(id));
    }

    // Buscar productos disponibles
    @GetMapping("/disponibles")
    public ResponseEntity<List<ProductoResponse>> buscarDisponibles() {
        return ResponseEntity.ok(productoService.buscarDisponibles());
    }

    // Buscar productos destacados
    @GetMapping("/destacados")
    public ResponseEntity<List<ProductoResponse>> buscarDestacados() {
        return ResponseEntity.ok(productoService.buscarDestacados());
    }

    // Buscar productos por categoría
    @GetMapping("/categoria/{idCategoria}")
    public ResponseEntity<List<ProductoResponse>> buscarPorCategoria(@PathVariable Long idCategoria) {
        return ResponseEntity.ok(productoService.buscarPorCategoria(idCategoria));
    }

    // Buscar productos por nombre
    @GetMapping("/buscar")
    public ResponseEntity<List<ProductoResponse>> buscarPorNombre(@RequestParam String nombre) {
        return ResponseEntity.ok(productoService.buscarPorNombre(nombre));
    }

    // Crear nuevo producto
    @PostMapping
    public ResponseEntity<ProductoResponse> crear(@Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productoService.crear(request));
    }

    // Actualizar producto
    @PutMapping("/{id}")
    public ResponseEntity<ProductoResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody ProductoRequest request) {
        return ResponseEntity.ok(productoService.actualizar(id, request));
    }

    // Eliminar producto
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
