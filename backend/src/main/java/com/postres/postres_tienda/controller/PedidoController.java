package com.postres.postres_tienda.controller;

import com.postres.postres_tienda.dto.request.PedidoRequest;
import com.postres.postres_tienda.dto.response.PedidoResponse;
import com.postres.postres_tienda.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class PedidoController {

    private final PedidoService pedidoService;

    // Crear nuevo pedido
    @PostMapping
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<PedidoResponse> crearPedido(@Valid @RequestBody PedidoRequest request) {
        PedidoResponse pedido = pedidoService.crearPedido(request);
        return new ResponseEntity<>(pedido, HttpStatus.CREATED);
    }

    // Obtener pedidos de un cliente
    @GetMapping("/cliente/{clienteId}")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<List<PedidoResponse>> obtenerPedidosCliente(@PathVariable Long clienteId) {
        List<PedidoResponse> pedidos = pedidoService.obtenerPedidosPorCliente(clienteId);
        return ResponseEntity.ok(pedidos);
    }

    // Obtener pedido por ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CLIENTE') or hasRole('ADMINISTRADOR')")
    public ResponseEntity<PedidoResponse> obtenerPedido(@PathVariable Long id) {
        PedidoResponse pedido = pedidoService.obtenerPorId(id);
        return ResponseEntity.ok(pedido);
    }
}
