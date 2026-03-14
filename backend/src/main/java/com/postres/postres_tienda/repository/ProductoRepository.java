package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    // Buscar producto por slug (único)
    Optional<Producto> findBySlug(String slug);

    // Verificar si existe un slug
    boolean existsBySlug(String slug);

    // Buscar productos por categoría
    @Query("SELECT p FROM Producto p WHERE p.categoria.id = :categoriaId")
    List<Producto> findByCategoriaId(@Param("categoriaId") Long categoriaId);

    // Buscar productos por categoría incluyendo subcategorías
    @Query("SELECT p FROM Producto p WHERE p.categoria.id = :categoriaId OR p.categoria.categoriaPadre.id = :categoriaId")
    List<Producto> findByCategoriaIdIncludingSubcategorias(@Param("categoriaId") Long categoriaId);

    // Buscar productos destacados
    List<Producto> findByDestacadoTrue();

    // Buscar productos disponibles
    List<Producto> findByDisponibleTrue();

    // Buscar por rango de precio
    List<Producto> findByPrecioBaseBetween(BigDecimal precioMin, BigDecimal precioMax);

    // Buscar por nombre (búsqueda parcial)
    @Query("SELECT p FROM Producto p WHERE LOWER(p.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    List<Producto> searchByNombre(@Param("nombre") String nombre);

    // Obtener productos más vendidos (requiere relación con DetallePedido)
    @Query("SELECT p FROM Producto p JOIN p.inventarios i JOIN DetallePedido dp ON dp.inventario.id = i.id GROUP BY p.id ORDER BY SUM(dp.cantidad) DESC LIMIT 10")
    List<Producto> findTopProductosMasVendidos();
}
