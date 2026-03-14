package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Imagen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImagenRepository extends JpaRepository<Imagen, Long> {

    // Buscar imágenes por producto
    List<Imagen> findByProductoId(Long productoId);

    // Buscar imágenes ordenadas por orden
    List<Imagen> findByProductoIdOrderByOrdenAsc(Long productoId);
}
