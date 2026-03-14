package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Inventario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    // Buscar inventarios por producto
    List<Inventario> findByProductoId(Long productoId);

    // Buscar inventario específico por producto y opción
    @Query("SELECT i FROM Inventario i WHERE i.producto.id = :productoId AND i.nombreOpcion = :nombreOpcion AND i.valorOpcion = :valorOpcion")
    Optional<Inventario> findByProductoAndOpcion(
            @Param("productoId") Long productoId,
            @Param("nombreOpcion") String nombreOpcion,
            @Param("valorOpcion") String valorOpcion);

    // Buscar inventarios con stock bajo (menos de 10 unidades)
    @Query("SELECT i FROM Inventario i WHERE i.stock < 10")
    List<Inventario> findInventariosConStockBajo();

    // Buscar inventarios sin stock
    List<Inventario> findByStock(Integer stock);
}
