package com.postres.postres_tienda.model;

import com.postres.postres_tienda.model.enums.EstadoFechaNacimiento;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDate;
import java.util.List;

// Entidad que representa un cliente del sistema
@Entity
@Table(name = "cliente")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@PrimaryKeyJoinColumn(name = "id")
@OnDelete(action = OnDeleteAction.CASCADE)
public class Cliente extends Persona {

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "fecha_nacimiento")
    private LocalDate fechaNacimiento;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_fecha_nacimiento", nullable = false)
    private EstadoFechaNacimiento estadoFechaNacimiento = EstadoFechaNacimiento.PENDIENTE;

    @Column(name = "google_id")
    private String googleId;

    @Column(name = "foto_perfil_url")
    private String fotoPerfilUrl;

    @Column(name = "email_verificado", nullable = false)
    private Boolean emailVerificado = false;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDate fechaRegistro;

    // Relación de uno a muchos con direcciones
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Direccion> direcciones;

    // Relación de uno a muchos con pedidos
    @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Pedido> pedidos;

    // Establece valores predeterminados antes de persistir
    @PrePersist
    protected void alCrear() {
        super.alCrear();
        if (fechaRegistro == null) {
            fechaRegistro = LocalDate.now();
        }
        if (estadoFechaNacimiento == null) {
            estadoFechaNacimiento = EstadoFechaNacimiento.PENDIENTE;
        }
        if (emailVerificado == null) {
            emailVerificado = false;
        }
    }
}
