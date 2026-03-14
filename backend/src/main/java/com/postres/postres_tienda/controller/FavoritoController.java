package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.FavoritoRequest;
import com.postres.postres_tienda.dto.response.FavoritoResponse;
import com.postres.postres_tienda.service.FavoritoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favoritos")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class FavoritoController {

    private final FavoritoService favoritoService;

    // Obtener favoritos por cliente
    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<FavoritoResponse>> obtenerFavoritosPorCliente(
            @PathVariable Long clienteId) {
        List<FavoritoResponse> favoritos = favoritoService.obtenerFavoritosPorCliente(clienteId);
        return ResponseEntity.ok(favoritos);
    }

    // Agregar producto a favoritos
    @PostMapping
    public ResponseEntity<FavoritoResponse> agregarFavorito(
            @Valid @RequestBody FavoritoRequest request) {
        FavoritoResponse favorito = favoritoService.agregarFavorito(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(favorito);
    }

    // Eliminar producto de favoritos
    @DeleteMapping("/cliente/{clienteId}/producto/{productoId}")
    public ResponseEntity<Map<String, String>> eliminarFavorito(
            @PathVariable Long clienteId,
            @PathVariable Long productoId) {
        favoritoService.eliminarFavorito(clienteId, productoId);
        return ResponseEntity.ok(Map.of("mensaje", "Producto eliminado de favoritos"));
    }

    // Verificar si un producto es favorito de un cliente
    @GetMapping("/cliente/{clienteId}/producto/{productoId}/existe")
    public ResponseEntity<Map<String, Boolean>> verificarFavorito(
            @PathVariable Long clienteId,
            @PathVariable Long productoId) {
        boolean esFavorito = favoritoService.esFavorito(clienteId, productoId);
        return ResponseEntity.ok(Map.of("esFavorito", esFavorito));
    }

    // Contar favoritos de un cliente
    @GetMapping("/cliente/{clienteId}/contar")
    public ResponseEntity<Map<String, Long>> contarFavoritos(
            @PathVariable Long clienteId) {
        long total = favoritoService.contarFavoritos(clienteId);
        return ResponseEntity.ok(Map.of("total", total));
    }
}
