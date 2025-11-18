package com.tarea4.t4.controllers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import com.tarea4.t4.services.MascotaService;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final MascotaService mascotaService;

    public ApiController(MascotaService mascotaService) {
        this.mascotaService = mascotaService;
    }

    @PostMapping("/nota")
    public ResponseEntity<Map<String, Object>> evaluarAviso(@RequestBody Map<String, Object> payload) {
        try {
            // 1. Extraemos los datos del JSON enviado por JavaScript
            // Se usa Object y toString() para ser flexible con los tipos numéricos de JSON
            Long avisoId = Long.valueOf(payload.get("avisoId").toString());
            Integer nota = Integer.valueOf(payload.get("nota").toString());

            // 2. Llamamos al servicio para guardar la nota y obtener el nuevo promedio
            String nuevoPromedio = mascotaService.agregarNota(avisoId, nota);

            // 3. Devolvemos respuesta exitosa con el nuevo promedio
            return ResponseEntity.ok(Map.of(
                "success", true, 
                "promedio", nuevoPromedio
            ));
            
        } catch (IllegalArgumentException e) {
            // Error de validación (nota fuera de rango)
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            // Otros errores (ej. aviso no encontrado)
            return ResponseEntity.status(500).body(Map.of("success", false, "message", "Error interno: " + e.getMessage()));
        }
    }
}