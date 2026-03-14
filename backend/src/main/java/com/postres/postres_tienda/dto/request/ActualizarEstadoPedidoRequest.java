package com.postres.postres_tienda.dto.request;

import com.postres.postres_tienda.model.enums.EstadoPedido;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// DTO para actualizar el estado de un pedido
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActualizarEstadoPedidoRequest {

    @NotNull(message = "El estado es obligatorio")
    private EstadoPedido estado;
}
