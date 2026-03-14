package com.postres.postres_tienda.dto.response;

import com.postres.postres_tienda.model.enums.EstadoTransaccion;
import com.postres.postres_tienda.model.enums.MetodoPago;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// DTO para respuestas de transacción
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransaccionResponse {
    private Long id;
    private Long pedidoId;
    private String pedidoCodigo;
    private MetodoPago metodoPago;
    private BigDecimal monto;
    private EstadoTransaccion estado;
    private LocalDateTime fechaTransaccion;
    private String detalles;
}
