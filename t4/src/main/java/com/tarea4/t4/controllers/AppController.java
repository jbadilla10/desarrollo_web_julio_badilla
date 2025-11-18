package com.tarea4.t4.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import java.util.Map;
import com.tarea4.t4.services.MascotaService;

@Controller
public class AppController {

    private final MascotaService mascotaService;

    // Inyección de dependencias del servicio
    public AppController(MascotaService mascotaService) {
        this.mascotaService = mascotaService;
    }

    @GetMapping("/")
    public String indexRoute(Model model) {
        // 1. Obtenemos los datos ya procesados por el servicio 
        List<Map<String, Object>> avisos = mascotaService.obtenerAvisosParaListado();
        
        // 2. Agregamos los datos al modelo para que Thymeleaf los use en el HTML
        model.addAttribute("avisos", avisos);
        
        // 3. Retornamos el nombre del archivo de plantilla 
        return "listado"; 
    }
}