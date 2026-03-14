package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.response.TransaccionResponse;
import com.postres.postres_tienda.model.enums.EstadoTransaccion;
import com.postres.postres_tienda.model.enums.MetodoPago;
import com.postres.postres_tienda.service.TransaccionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/transacciones")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class TransaccionController {

    private final TransaccionService transaccionService;

    // Crear nueva transacción
    @PostMapping
    public ResponseEntity<TransaccionResponse> crear(
            @RequestParam Long idPedido,
            @RequestParam MetodoPago metodoPago,
            @RequestParam BigDecimal monto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transaccionService.crear(idPedido, metodoPago, monto));
    }

    // Buscar transacción por ID
    @GetMapping("/{id}")
    public ResponseEntity<TransaccionResponse> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(transaccionService.buscarPorId(id));
    }

    // Buscar transacciones por ID de pedido
    @GetMapping("/pedido/{idPedido}")
    public ResponseEntity<List<TransaccionResponse>> buscarPorPedido(@PathVariable Long idPedido) {
        return ResponseEntity.ok(transaccionService.buscarPorPedido(idPedido));
    }

    // Buscar transacciones por estado
    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<TransaccionResponse>> buscarPorEstado(@PathVariable EstadoTransaccion estado) {
        return ResponseEntity.ok(transaccionService.buscarPorEstado(estado));
    }

    // Obtener todas las transacciones
    @GetMapping
    public ResponseEntity<List<TransaccionResponse>> buscarTodas() {
        return ResponseEntity.ok(transaccionService.buscarTodas());
    }

    // Calcular total de ventas
    @GetMapping("/total-ventas")
    public ResponseEntity<BigDecimal> calcularTotalVentas() {
        return ResponseEntity.ok(transaccionService.calcularTotalVentas());
    }

    // Confirmar pago de transacción
    @PatchMapping("/{id}/confirmar")
    public ResponseEntity<TransaccionResponse> confirmarPago(@PathVariable Long id) {
        return ResponseEntity.ok(transaccionService.confirmarPago(id));
    }

    // Rechazar pago de transacción
    @PatchMapping("/{id}/rechazar")
    public ResponseEntity<TransaccionResponse> rechazarPago(@PathVariable Long id) {
        return ResponseEntity.ok(transaccionService.rechazarPago(id));
    }
}
