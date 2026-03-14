package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.response.AdministradorResponse;
import com.postres.postres_tienda.service.AdministradorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/administradores")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class AdministradorController {

    private final AdministradorService administradorService;

    // Crear nuevo administrador
    @PostMapping
    public ResponseEntity<AdministradorResponse> crear(
            @RequestParam String nombre,
            @RequestParam String apellido,
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam String dni,
            @RequestParam(required = false) String telefono,
            @RequestParam Integer nivelAcceso) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(administradorService.crear(nombre, apellido, email, password, dni, telefono, nivelAcceso));
    }

    // Buscar administrador por ID
    @GetMapping("/{id}")
    public ResponseEntity<AdministradorResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(administradorService.buscarPorId(id));
    }

    // Buscar administrador por email
    @GetMapping("/email")
    public ResponseEntity<AdministradorResponse> buscarPorEmail(@RequestParam String email) {
        return ResponseEntity.ok(administradorService.buscarPorEmail(email));
    }

    // Buscar todos los administradores
    @GetMapping
    public ResponseEntity<List<AdministradorResponse>> buscarTodos() {
        return ResponseEntity.ok(administradorService.buscarTodos());
    }

    // Buscar administradores por nivel de acceso
    @GetMapping("/nivel/{nivel}")
    public ResponseEntity<List<AdministradorResponse>> buscarPorNivelAcceso(@PathVariable Integer nivel) {
        return ResponseEntity.ok(administradorService.buscarPorNivelAcceso(nivel));
    }

    // Buscar super administradores
    @GetMapping("/super-admins")
    public ResponseEntity<List<AdministradorResponse>> buscarSuperAdministradores() {
        return ResponseEntity.ok(administradorService.buscarSuperAdministradores());
    }

    // Actualizar administrador
    @PutMapping("/{id}")
    public ResponseEntity<AdministradorResponse> actualizar(
            @PathVariable Long id,
            @RequestParam String nombre,
            @RequestParam String apellido,
            @RequestParam String email,
            @RequestParam String dni,
            @RequestParam(required = false) String telefono,
            @RequestParam Integer nivelAcceso) {
        return ResponseEntity
                .ok(administradorService.actualizar(id, nombre, apellido, email, dni, telefono, nivelAcceso));
    }

    // Eliminar administrador
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        administradorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    // Cambiar contraseña de administrador
    @PatchMapping("/{id}/cambiar-password")
    public ResponseEntity<AdministradorResponse> cambiarPassword(
            @PathVariable Long id,
            @RequestParam String passwordAntigua,
            @RequestParam String passwordNueva) {
        return ResponseEntity.ok(administradorService.cambiarPassword(id, passwordAntigua, passwordNueva));
    }

    // Actualizar nivel de acceso de administrador
    @PatchMapping("/{id}/nivel-acceso")
    public ResponseEntity<AdministradorResponse> actualizarNivelAcceso(
            @PathVariable Long id,
            @RequestParam Integer nuevoNivel) {
        return ResponseEntity.ok(administradorService.actualizarNivelAcceso(id, nuevoNivel));
    }

    // Verificar si un administrador tiene un nivel de acceso específico
    @GetMapping("/{id}/tiene-acceso")
    public ResponseEntity<Boolean> tieneAcceso(
            @PathVariable Long id,
            @RequestParam Integer nivelRequerido) {
        return ResponseEntity.ok(administradorService.tieneAcceso(id, nivelRequerido));
    }
}
