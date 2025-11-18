package com.tarea4.t4.services;

import org.springframework.stereotype.Service;

import com.tarea4.t4.models.AvisoAdopcion;
import com.tarea4.t4.models.Nota;
import com.tarea4.t4.repositories.AvisoRepository;
import com.tarea4.t4.repositories.NotaRepository;

import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MascotaService {

    private final AvisoRepository avisoRepository;
    private final NotaRepository notaRepository;

    public MascotaService(AvisoRepository avisoRepository, NotaRepository notaRepository) {
        this.avisoRepository = avisoRepository;
        this.notaRepository = notaRepository;
    }

    // Obtiene la lista de avisos formateada para la vista HTML
    public List<Map<String, Object>> obtenerAvisosParaListado() {
        List<AvisoAdopcion> avisos = avisoRepository.findAllByOrderByFechaPublicacionDesc();
        List<Map<String, Object>> datos = new ArrayList<>();
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        for (AvisoAdopcion aviso : avisos) {
            Map<String, Object> mapa = new HashMap<>();
            mapa.put("id", aviso.getId());
            
            // Formato de fecha: YYYY-MM-DD
            mapa.put("fecha", aviso.getFechaPublicacion().format(formatter));
            
            // Sector
            mapa.put("sector", aviso.getSector() != null ? aviso.getSector() : "");
            
            // Formato combinado: "Cantidad Tipo Edad" 
            String unidad = "a".equals(aviso.getUnidadMedida()) ? "años" : "meses";
            String infoMascota = String.format("%d %s %d %s", 
                aviso.getCantidad(), 
                aviso.getTipo(), 
                aviso.getEdad(), 
                unidad
            );
            mapa.put("infoMascota", infoMascota);
            
            // Comuna
            mapa.put("comuna", aviso.getComuna().getNombre());
            
            // Cálculo del promedio de notas
            mapa.put("promedio", calcularPromedio(aviso.getNotas()));
            
            datos.add(mapa);
        }
        return datos;
    }

    // Guarda una nueva nota y devuelve el nuevo promedio
    public String agregarNota(Long avisoId, Integer valorNota) {
        if (valorNota < 1 || valorNota > 7) {
            throw new IllegalArgumentException("La nota debe estar entre 1 y 7");
        }

        Optional<AvisoAdopcion> avisoOpt = avisoRepository.findById(avisoId);
        if (avisoOpt.isPresent()) {
            AvisoAdopcion aviso = avisoOpt.get();
            
            // Crear y guardar la nueva nota
            Nota nuevaNota = new Nota(valorNota, aviso);
            notaRepository.save(nuevaNota);
            
            // Recargar las notas para incluir la nueva en el cálculo
            // (Hibernate suele mantener la lista en caché, así que añadimos manualmente o refrescamos)
            aviso.getNotas().add(nuevaNota); 
            
            return calcularPromedio(aviso.getNotas());
        } else {
            throw new RuntimeException("Aviso no encontrado");
        }
    }

    // Método auxiliar para calcular promedio
    private String calcularPromedio(List<Nota> notas) {
        if (notas == null || notas.isEmpty()) {
            return "-";
        }
        double suma = 0;
        for (Nota n : notas) {
            suma += n.getNota();
        }
        double promedio = suma / notas.size();
        // Retornar con 1 decimal o entero si es exacto, según prefieras.
        // El ejemplo del enunciado muestra enteros ("6"), pero un promedio suele tener decimales.
        // Usaremos formato con 1 decimal para precisión, o Math.round si quieres enteros.
        return String.format(Locale.US, "%.1f", promedio); 
    }
}