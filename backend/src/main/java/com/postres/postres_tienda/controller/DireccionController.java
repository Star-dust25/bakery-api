package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.DireccionRequest;
import com.postres.postres_tienda.dto.response.DireccionResponse;
import com.postres.postres_tienda.service.DireccionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cliente/direcciones")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class DireccionController {

    private final DireccionService direccionService;

    // Obtener todas las direcciones del cliente
    @GetMapping
    public ResponseEntity<List<DireccionResponse>> obtenerMisDirecciones(@RequestParam Long clienteId) {
        return ResponseEntity.ok(direccionService.obtenerDireccionesCliente(clienteId));
    }

    // Obtener una dirección por ID
    @GetMapping("/{id}")
    public ResponseEntity<DireccionResponse> obtenerDireccion(
            @PathVariable Long id,
            @RequestParam Long clienteId) {
        return ResponseEntity.ok(direccionService.obtenerDireccionPorId(id, clienteId));
    }

    // Crear nueva dirección
    @PostMapping
    public ResponseEntity<DireccionResponse> crearDireccion(
            @Valid @RequestBody DireccionRequest request,
            @RequestParam Long clienteId) {
        DireccionResponse response = direccionService.crearDireccion(clienteId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Actualizar dirección
    @PutMapping("/{id}")
    public ResponseEntity<DireccionResponse> actualizarDireccion(
            @PathVariable Long id,
            @Valid @RequestBody DireccionRequest request,
            @RequestParam Long clienteId) {
        return ResponseEntity.ok(direccionService.actualizarDireccion(id, clienteId, request));
    }

    // Eliminar dirección
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> eliminarDireccion(
            @PathVariable Long id,
            @RequestParam Long clienteId) {
        direccionService.eliminarDireccion(id, clienteId);
        return ResponseEntity.ok(Map.of("mensaje", "Dirección eliminada exitosamente"));
    }

    // Establecer dirección predeterminada
    @PatchMapping("/{id}/predeterminada")
    public ResponseEntity<DireccionResponse> establecerPredeterminada(
            @PathVariable Long id,
            @RequestParam Long clienteId) {
        return ResponseEntity.ok(direccionService.establecerPredeterminada(id, clienteId));
    }
}
