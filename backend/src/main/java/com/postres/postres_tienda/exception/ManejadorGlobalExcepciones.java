package com.postres.postres_tienda.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class ManejadorGlobalExcepciones {
    // Manejar excepciones globalmente
    @ExceptionHandler(RecursoNoEncontradoException.class)
    public ResponseEntity<RespuestaError> manejarRecursoNoEncontrado(RecursoNoEncontradoException ex) {
        // Usar mensaje genérico para no revelar información de seguridad
        String message = ex.getMessage();

        // Si el mensaje contiene "email", usar un mensaje genérico de credenciales
        if (message != null && message.toLowerCase().contains("email")) {
            message = "Credenciales incorrectas";
        }

        RespuestaError error = RespuestaError.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.NOT_FOUND.value())
                .error("Not Found")
                .message(message)
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    // Manejar excepciones de solicitud incorrecta
    @ExceptionHandler(SolicitudIncorrectaException.class)
    public ResponseEntity<RespuestaError> manejarSolicitudIncorrecta(SolicitudIncorrectaException ex) {
        RespuestaError error = RespuestaError.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.BAD_REQUEST.value())
                .error("Bad Request")
                .message(ex.getMessage())
                .build();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    // Manejar excepciones de stock insuficiente
    @ExceptionHandler(StockInsuficienteException.class)
    public ResponseEntity<RespuestaError> manejarStockInsuficiente(StockInsuficienteException ex) {
        RespuestaError error = RespuestaError.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.CONFLICT.value())
                .error("Insufficient Stock")
                .message(ex.getMessage())
                .build();
        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    // Manejar excepciones de validación
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<RespuestaErrorValidacion> manejarExcepcionesValidacion(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        Map<String, String> notBlankErrors = new HashMap<>();
        Map<String, String> patternErrors = new HashMap<>();
        Map<String, String> otherErrors = new HashMap<>();

        // Separar errores por tipo para priorizarlos
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            String code = error.getCode();

            // Clasificar errores por prioridad
            if ("NotBlank".equals(code)) {
                notBlankErrors.put(fieldName, errorMessage);
            } else if ("Pattern".equals(code)) {
                patternErrors.put(fieldName, errorMessage);
            } else {
                // Size, Email, etc.
                if (!otherErrors.containsKey(fieldName)) {
                    otherErrors.put(fieldName, errorMessage);
                }
            }
        });

        // Aplicar prioridades: NotBlank > Pattern > Otros
        // Primero agregar los errores de menor prioridad
        errors.putAll(otherErrors);
        // Luego sobrescribir con Pattern (prioridad media)
        patternErrors.forEach((field, message) -> {
            errors.put(field, message);
        });
        // Finalmente sobrescribir con NotBlank (prioridad más alta)
        notBlankErrors.forEach((field, message) -> {
            errors.put(field, message);
        });

        RespuestaErrorValidacion response = RespuestaErrorValidacion.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.BAD_REQUEST.value())
                .error("Validation Failed")
                .message("Error de validación en los campos")
                .errors(errors)
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    // Manejar excepciones genéricas
    @ExceptionHandler(Exception.class)
    public ResponseEntity<RespuestaError> manejarExcepcionGenerica(Exception ex) {
        RespuestaError error = RespuestaError.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .error("Internal Server Error")
                .message("Ha ocurrido un error inesperado: " + ex.getMessage())
                .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    // Clase para respuestas de error genéricas

    @lombok.Data
    @lombok.Builder
    public static class RespuestaError {
        private LocalDateTime timestamp;
        private int status;
        private String error;
        private String message;
    }

    // Clase para respuestas de error de validación
    @lombok.Data
    @lombok.Builder
    public static class RespuestaErrorValidacion {
        private LocalDateTime timestamp;
        private int status;
        private String error;
        private String message;
        private Map<String, String> errors;
    }
}
