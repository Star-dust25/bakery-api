package com.postres.postres_tienda.exception;

// Excepción personalizada para recursos no encontrados
public class RecursoNoEncontradoException extends RuntimeException {
    public RecursoNoEncontradoException(String message) {
        super(message);
    }

    public RecursoNoEncontradoException(String resourceName, Long id) {
        super(String.format("%s no encontrado con ID: %d", resourceName, id));
    }

    public RecursoNoEncontradoException(String resourceName, String field, Object value) {
        super(String.format("%s no encontrado con %s: %s", resourceName, field, value));
    }
}
