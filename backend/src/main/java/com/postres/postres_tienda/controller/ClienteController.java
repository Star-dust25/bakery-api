package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.ClienteRequest;
import com.postres.postres_tienda.dto.request.RecuperacionPasswordRequest;
import com.postres.postres_tienda.dto.response.ClienteResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.service.ClienteService;
import com.postres.postres_tienda.service.EmailVerificacionService;
import com.postres.postres_tienda.service.RecuperacionPasswordService;
import jakarta.mail.MessagingException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class ClienteController {

    private final ClienteService clienteService;
    private final RecuperacionPasswordService recuperacionPasswordService;
    private final EmailVerificacionService emailVerificacionService;

    // Registrar nuevo cliente
    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@Valid @RequestBody ClienteRequest request) {
        try {
            ClienteResponse response = clienteService.registrar(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (com.postres.postres_tienda.exception.SolicitudIncorrectaException e) {
            Map<String, Object> errorResponse = new java.util.HashMap<>();
            String mensaje = e.getMessage();

            if (mensaje.contains("correo") || mensaje.contains("email")) {
                errorResponse.put("fieldErrors", Map.of("email", mensaje));
            } else if (mensaje.contains("contraseña") || mensaje.contains("password")) {
                errorResponse.put("fieldErrors", Map.of("password", mensaje));
            } else {
                errorResponse.put("message", mensaje);
            }

            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }

    // Iniciar sesión
    @PostMapping("/login")
    public ResponseEntity<ClienteResponse> iniciarSesion(@RequestBody Map<String, String> credenciales) {
        String email = credenciales.get("email");
        String password = credenciales.get("password");
        return ResponseEntity.ok(clienteService.iniciarSesion(email, password));
    }

    // Buscar cliente por ID
    @GetMapping("/{id}")
    public ResponseEntity<ClienteResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(clienteService.buscarPorId(id));
    }

    // Buscar cliente por email
    @GetMapping("/email")
    public ResponseEntity<ClienteResponse> buscarPorEmail(@RequestParam String email) {
        return ResponseEntity.ok(clienteService.buscarPorEmail(email));
    }

    // Obtener todos los clientes
    @GetMapping
    public ResponseEntity<List<ClienteResponse>> buscarTodos() {
        return ResponseEntity.ok(clienteService.buscarTodos());
    }

    // Actualizar cliente
    @PutMapping("/{id}")
    public ResponseEntity<ClienteResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody ClienteRequest request) {
        return ResponseEntity.ok(clienteService.actualizar(id, request));
    }

    // Recuperación de contraseña
    @PostMapping("/recuperar-password/solicitar")
    public ResponseEntity<Map<String, Object>> solicitarRecuperacion(
            @RequestBody RecuperacionPasswordRequest request) {
        try {
            recuperacionPasswordService.solicitarRecuperacion(request.getEmail());
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Código enviado exitosamente. Revisa tu email."));
        } catch (RecursoNoEncontradoException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "success", false,
                            "message", "Este correo no está registrado en nuestro sistema"));
        } catch (SolicitudIncorrectaException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "success", false,
                            "message", e.getMessage()));
        } catch (MessagingException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "success", false,
                            "message", "Error al enviar el email. Inténtalo más tarde."));
        }
    }

    // Verificar código de recuperación
    @PostMapping("/recuperar-password/verificar")
    public ResponseEntity<Map<String, String>> verificarCodigo(
            @RequestBody RecuperacionPasswordRequest request) {
        boolean esValido = recuperacionPasswordService.verificarCodigo(
                request.getEmail(),
                request.getCodigo());

        if (esValido) {
            return ResponseEntity.ok(Map.of(
                    "message", "Código verificado exitosamente"));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Código incorrecto"));
        }
    }

    // Cambiar contraseña / Recuperación de contraseña
    @PostMapping("/recuperar-password/cambiar")
    public ResponseEntity<Map<String, String>> cambiarPassword(
            @RequestBody RecuperacionPasswordRequest request) {
        recuperacionPasswordService.cambiarPassword(
                request.getEmail(),
                request.getCodigo(),
                request.getNuevaPassword());

        return ResponseEntity.ok(Map.of(
                "message", "Contraseña cambiada exitosamente"));
    }

    // Verificación de email por token
    @GetMapping("/verificar-email/{token}")
    public ResponseEntity<Map<String, String>> verificarEmail(@PathVariable String token) {
        emailVerificacionService.verificarEmail(token);
        return ResponseEntity.ok(Map.of(
                "message", "Email verificado exitosamente. Ahora puedes iniciar sesión."));
    }
}
