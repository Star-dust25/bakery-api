package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.CarritoRequest;
import com.postres.postres_tienda.dto.response.CarritoResponse;
import com.postres.postres_tienda.dto.response.CarritoResumenResponse;
import com.postres.postres_tienda.service.CarritoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/carrito")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class CarritoController {

    private final CarritoService carritoService;

    // Obtener el carrito de un cliente
    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<CarritoResponse>> obtenerCarrito(
            @PathVariable Long clienteId) {
        List<CarritoResponse> carrito = carritoService.obtenerCarritoPorCliente(clienteId);
        return ResponseEntity.ok(carrito);
    }

    // Obtener resumen del carrito de un cliente
    @GetMapping("/cliente/{clienteId}/resumen")
    public ResponseEntity<CarritoResumenResponse> obtenerResumen(
            @PathVariable Long clienteId) {
        CarritoResumenResponse resumen = carritoService.obtenerResumenCarrito(clienteId);
        return ResponseEntity.ok(resumen);
    }

    // Agregar un item al carrito
    @PostMapping
    public ResponseEntity<CarritoResponse> agregarAlCarrito(
            @Valid @RequestBody CarritoRequest request) {
        CarritoResponse carrito = carritoService.agregarAlCarrito(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(carrito);
    }

    // Actualizar la cantidad de un item en el carrito
    @PutMapping("/cliente/{clienteId}/inventario/{inventarioId}")
    public ResponseEntity<CarritoResponse> actualizarCantidad(
            @PathVariable Long clienteId,
            @PathVariable Long inventarioId,
            @RequestBody Map<String, Integer> body) {
        Integer cantidad = body.get("cantidad");
        CarritoResponse carrito = carritoService.actualizarCantidad(clienteId, inventarioId, cantidad);
        return ResponseEntity.ok(carrito);
    }

    // Eliminar un item del carrito
    @DeleteMapping("/cliente/{clienteId}/inventario/{inventarioId}")
    public ResponseEntity<Map<String, String>> eliminarDelCarrito(
            @PathVariable Long clienteId,
            @PathVariable Long inventarioId) {
        carritoService.eliminarDelCarrito(clienteId, inventarioId);
        return ResponseEntity.ok(Map.of("mensaje", "Producto eliminado del carrito"));
    }

    // Vaciar el carrito de un cliente
    @DeleteMapping("/cliente/{clienteId}")
    public ResponseEntity<Map<String, String>> vaciarCarrito(
            @PathVariable Long clienteId) {
        carritoService.vaciarCarrito(clienteId);
        return ResponseEntity.ok(Map.of("mensaje", "Carrito vaciado exitosamente"));
    }

    // Contar la cantidad total de items en el carrito de un cliente
    @GetMapping("/cliente/{clienteId}/contar")
    public ResponseEntity<Map<String, Long>> contarItems(
            @PathVariable Long clienteId) {
        long total = carritoService.contarItems(clienteId);
        return ResponseEntity.ok(Map.of("total", total));
    }
}
