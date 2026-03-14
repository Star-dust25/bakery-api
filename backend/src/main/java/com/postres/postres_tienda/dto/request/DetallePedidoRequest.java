package com.postres.postres_tienda.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// DTO para solicitudes de detalle de pedido
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetallePedidoRequest {

    @NotNull(message = "El ID del inventario es obligatorio")
    private Long inventarioId;

    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer cantidad;
}
