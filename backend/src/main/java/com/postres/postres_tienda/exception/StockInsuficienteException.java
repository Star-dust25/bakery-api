package com.postres.postres_tienda.exception;

// Excepción personalizada para stock insuficiente
public class StockInsuficienteException extends RuntimeException {
    public StockInsuficienteException(String message) {
        super(message);
    }

    public StockInsuficienteException(String productoNombre, Integer stockDisponible, Integer cantidadSolicitada) {
        super(String.format("Stock insuficiente para '%s'. Disponible: %d, Solicitado: %d",
                productoNombre, stockDisponible, cantidadSolicitada));
    }
}
