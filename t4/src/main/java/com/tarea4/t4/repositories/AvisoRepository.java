package com.tarea4.t4.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.tarea4.t4.models.AvisoAdopcion;

import java.util.List;

@Repository
public interface AvisoRepository extends JpaRepository<AvisoAdopcion, Long> {
    // Método para obtener todos los avisos ordenados por fecha (más recientes primero)
    List<AvisoAdopcion> findAllByOrderByFechaPublicacionDesc();
}