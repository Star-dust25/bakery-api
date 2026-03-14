package com.postres.postres_tienda.exception;

// Excepción personalizada para solicitudes incorrectas
public class SolicitudIncorrectaException extends RuntimeException {
    public SolicitudIncorrectaException(String message) {
        super(message);
    }
}
