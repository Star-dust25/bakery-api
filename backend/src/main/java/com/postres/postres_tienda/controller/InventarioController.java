package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.response.InventarioResponse;
import com.postres.postres_tienda.service.InventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class InventarioController {

    private final InventarioService inventarioService;

    // Crear nuevo inventario
    @PostMapping
    public ResponseEntity<InventarioResponse> crear(
            @RequestParam Long idProducto,
            @RequestParam String nombreOpcion,
            @RequestParam String valorOpcion,
            @RequestParam(required = false) BigDecimal precioAdicional,
            @RequestParam(required = false) Integer stock) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventarioService.crear(idProducto, nombreOpcion, valorOpcion, precioAdicional, stock));
    }

    // Buscar inventario por ID
    @GetMapping("/{id}")
    public ResponseEntity<InventarioResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(inventarioService.buscarPorId(id));
    }

    // Buscar inventarios por ID de producto
    @GetMapping("/producto/{idProducto}")
    public ResponseEntity<List<InventarioResponse>> buscarPorProducto(@PathVariable Long idProducto) {
        return ResponseEntity.ok(inventarioService.buscarPorProducto(idProducto));
    }

    // Buscar inventarios con bajo stock
    @GetMapping("/bajo-stock")
    public ResponseEntity<List<InventarioResponse>> buscarBajoStock(@RequestParam(defaultValue = "10") Integer minimo) {
        return ResponseEntity.ok(inventarioService.buscarBajoStock(minimo));
    }

    // Buscar inventarios sin stock
    @GetMapping("/sin-stock")
    public ResponseEntity<List<InventarioResponse>> buscarSinStock() {
        return ResponseEntity.ok(inventarioService.buscarSinStock());
    }

    // Buscar todos los inventarios
    @GetMapping
    public ResponseEntity<List<InventarioResponse>> buscarTodos() {
        return ResponseEntity.ok(inventarioService.buscarTodos());
    }

    // Actualizar inventario
    @PutMapping("/{id}")
    public ResponseEntity<InventarioResponse> actualizar(
            @PathVariable Long id,
            @RequestParam String nombreOpcion,
            @RequestParam String valorOpcion,
            @RequestParam(required = false) BigDecimal precioAdicional,
            @RequestParam(required = false) Integer stock) {
        return ResponseEntity.ok(inventarioService.actualizar(id, nombreOpcion, valorOpcion, precioAdicional, stock));
    }

    // Eliminar inventario
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        inventarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    // Agregar stock
    @PatchMapping("/{id}/agregar-stock")
    public ResponseEntity<InventarioResponse> agregarStock(
            @PathVariable Long id,
            @RequestParam Integer cantidad) {
        return ResponseEntity.ok(inventarioService.agregarStock(id, cantidad));
    }

    // Reducir stock
    @PatchMapping("/{id}/reducir-stock")
    public ResponseEntity<InventarioResponse> reducirStock(
            @PathVariable Long id,
            @RequestParam Integer cantidad) {
        return ResponseEntity.ok(inventarioService.reducirStock(id, cantidad));
    }

    // Establecer stock
    @PatchMapping("/{id}/establecer-stock")
    public ResponseEntity<InventarioResponse> establecerStock(
            @PathVariable Long id,
            @RequestParam Integer cantidad) {
        return ResponseEntity.ok(inventarioService.establecerStock(id, cantidad));
    }

    // Verificar disponibilidad
    @GetMapping("/{id}/verificar-disponibilidad")
    public ResponseEntity<Boolean> verificarDisponibilidad(
            @PathVariable Long id,
            @RequestParam Integer cantidad) {
        return ResponseEntity.ok(inventarioService.verificarDisponibilidad(id, cantidad));
    }
}
