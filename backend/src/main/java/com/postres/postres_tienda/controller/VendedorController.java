package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.response.VendedorResponse;
import com.postres.postres_tienda.service.VendedorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendedores")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class VendedorController {

    private final VendedorService vendedorService;

    // Crear nuevo vendedor
    @PostMapping
    public ResponseEntity<VendedorResponse> crear(
            @RequestParam String nombre,
            @RequestParam String apellido,
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam(required = false) String telefono,
            @RequestParam(required = false) String turno,
            @RequestParam(required = false) String observaciones) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(vendedorService.crear(nombre, apellido, email, password, telefono, turno, observaciones));
    }

    // Buscar vendedor por ID
    @GetMapping("/{id}")
    public ResponseEntity<VendedorResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(vendedorService.buscarPorId(id));
    }

    // Buscar vendedor por email
    @GetMapping("/email")
    public ResponseEntity<VendedorResponse> buscarPorEmail(@RequestParam String email) {
        return ResponseEntity.ok(vendedorService.buscarPorEmail(email));
    }

    // Obtener todos los vendedores
    @GetMapping
    public ResponseEntity<List<VendedorResponse>> buscarTodos() {
        return ResponseEntity.ok(vendedorService.buscarTodos());
    }

    // Obtener vendedores activos
    @GetMapping("/activos")
    public ResponseEntity<List<VendedorResponse>> buscarActivos() {
        return ResponseEntity.ok(vendedorService.buscarActivos());
    }

    // Actualizar vendedor
    @PutMapping("/{id}")
    public ResponseEntity<VendedorResponse> actualizar(
            @PathVariable Long id,
            @RequestParam String nombre,
            @RequestParam String apellido,
            @RequestParam String email,
            @RequestParam(required = false) String telefono,
            @RequestParam(required = false) String turno,
            @RequestParam(required = false) String observaciones,
            @RequestParam(required = false) Boolean activo) {
        return ResponseEntity.ok(
                vendedorService.actualizar(id, nombre, apellido, email, telefono, turno, observaciones, activo));
    }

    // Eliminar vendedor
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        vendedorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    // Cambiar contraseña de vendedor
    @PatchMapping("/{id}/cambiar-password")
    public ResponseEntity<VendedorResponse> cambiarPassword(
            @PathVariable Long id,
            @RequestParam String passwordAntigua,
            @RequestParam String passwordNueva) {
        return ResponseEntity.ok(vendedorService.cambiarPassword(id, passwordAntigua, passwordNueva));
    }

    // Cambiar estado de vendedor
    @PatchMapping("/{id}/estado")
    public ResponseEntity<VendedorResponse> cambiarEstado(
            @PathVariable Long id,
            @RequestParam Boolean nuevoEstado) {
        return ResponseEntity.ok(vendedorService.cambiarEstado(id, nuevoEstado));
    }
}
