# app.py 

import os
import re
from datetime import datetime, timedelta
from flask import Flask, render_template, request, redirect, url_for, jsonify, flash
# Importaciones de SQLAlchemy necesarias para consultas de agregación
from sqlalchemy.orm import joinedload
from sqlalchemy import func, extract # func para count, date, etc. extract para mes/año
from werkzeug.utils import secure_filename

# Importaciones locales
from db import SessionLocal
# Asegúrate de importar Comentario también
from models.models import Region, Comuna, AvisoAdopcion, Foto, ContactarPor, Comentario

# Configuración inicial de Flask
app = Flask(__name__)
app.secret_key = "secret_key"
# Configuración de la carpeta de subida de archivos
UPLOAD_FOLDER = 'static/img'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # Límite de 16MB

os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# --- Rutas de la Aplicación  ---

@app.route("/")
def portada():
    
    with SessionLocal() as db:
        avisos_recientes = db.query(AvisoAdopcion)\
            .options(joinedload(AvisoAdopcion.comuna), joinedload(AvisoAdopcion.fotos))\
            .order_by(AvisoAdopcion.fecha_ingreso.desc())\
            .limit(5)\
            .all()
    return render_template("index.html", avisos=avisos_recientes)

@app.route("/agregar", methods=["GET", "POST"])
def agregar():
    
    if request.method == "POST":
        with SessionLocal() as db:
            try:
                # --- Recolección de Datos del Formulario ---
                region_id_str = request.form.get("seleccion-region")
                comuna_id_str = request.form.get("seleccion-comuna")
                sector = request.form.get("sector", "").strip() 
                nombre_contacto = request.form.get("nombre", "").strip()
                email_contacto = request.form.get("email", "").strip()
                celular_contacto = request.form.get("phone", "").strip() or None
                tipo_mascota = request.form.get("tipo-mascota")
                cantidad_str = request.form.get("cantidad-mascotas")
                edad_str = request.form.get("edad-mascotas")
                unidad_medida_str = request.form.get("formato-edad") 
                fecha_entrega_str = request.form.get("fecha-entrega")
                descripcion = request.form.get("descripcion", "").strip() or None
                fotos_subidas = request.files.getlist("foto")
                contactos_seleccionados = request.form.getlist("contacto") 

                # --- Validación del Lado del Servidor  ---
                errores_validacion = []

                # Región y Comuna (obligatorio)
                region_id = None
                comuna_id = None
                if not region_id_str:
                    errores_validacion.append("Debe seleccionar una región.")
                else:
                    try:
                        region_id = int(region_id_str)
                        if not db.query(Region).filter(Region.id == region_id).first():
                             errores_validacion.append("La región seleccionada no es válida.")
                    except ValueError:
                         errores_validacion.append("El ID de región no es válido.")

                if not comuna_id_str:
                    errores_validacion.append("Debe seleccionar una comuna.")
                elif region_id: # Solo validamos comuna si la región es válida
                    try:
                        comuna_id = int(comuna_id_str)
                        comuna_obj = db.query(Comuna).filter(Comuna.id == comuna_id, Comuna.region_id == region_id).first()
                        if not comuna_obj:
                             errores_validacion.append("La comuna seleccionada no es válida o no pertenece a la región indicada.")
                    except ValueError:
                         errores_validacion.append("El ID de comuna no es válido.")

                # Sector (opcional, max 100)
                if sector and len(sector) > 100:
                    errores_validacion.append("El sector no debe exceder los 100 caracteres.")

                # Nombre (obligatorio, min 3, max 200)
                if not nombre_contacto or not (3 <= len(nombre_contacto) <= 200):
                    errores_validacion.append("El nombre es obligatorio y debe tener entre 3 y 200 caracteres.")

                # Email (obligatorio, formato, max 100)
                email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
                if not email_contacto or len(email_contacto) > 100 or not re.match(email_regex, email_contacto):
                    errores_validacion.append("El email es obligatorio, debe tener un formato válido y máximo 100 caracteres.")

                # Celular (opcional, formato +NNN.NNNNNNNN)
                celular_regex = r'^\+\d{1,3}\.\d{8,}$' # 1-3 digitos pais, al menos 8 numero
                if celular_contacto and not re.match(celular_regex, celular_contacto):
                    errores_validacion.append("El formato del número de celular es incorrecto (ej: +569.12345678).")

                # Contactar por (opcional, max 5, IDs/URLs validados)
                medios_validos = {"whatsapp", "telegram", "X", "instagram", "tiktok", "otra"}
                if len(contactos_seleccionados) > 5:
                    errores_validacion.append("No puede seleccionar más de 5 métodos de contacto.")
                else:
                    for medio in contactos_seleccionados:
                        if medio not in medios_validos:
                            errores_validacion.append(f"El medio de contacto '{medio}' no es válido.")
                            break
                        identificador = request.form.get(f"ID_{medio}", "").strip()
                        if not (4 <= len(identificador) <= 50):
                            errores_validacion.append(f"El ID/URL para '{medio.capitalize()}' es obligatorio si se selecciona y debe tener entre 4 y 50 caracteres.")

                # Tipo mascota 
                if not tipo_mascota or tipo_mascota not in ['gato', 'perro']:
                     errores_validacion.append("Debe seleccionar un tipo de mascota válido (gato o perro).")

                # Cantidad (obligatorio, entero >= 1)
                cantidad = None
                try:
                    cantidad_int = int(cantidad_str)
                    if cantidad_int < 1:
                        errores_validacion.append("La cantidad debe ser un número entero mayor o igual a 1.")
                except (ValueError, TypeError):
                     errores_validacion.append("La cantidad debe ser un número entero.")

                # Edad (obligatorio, entero >= 1)
                edad = None
                try:
                    edad_int = int(edad_str)
                    if edad_int < 1:
                        errores_validacion.append("La edad debe ser un número entero mayor o igual a 1.")
                except (ValueError, TypeError):
                     errores_validacion.append("La edad debe ser un número entero.")

                # Unidad medida edad 
                if not unidad_medida_str or unidad_medida_str not in ['meses', 'años']:
                     errores_validacion.append("Debe seleccionar la unidad de medida para la edad (meses o años).")

                # Fecha entrega (obligatorio, formato, >= ahora + 3 horas)
                fecha_entrega = None
                if not fecha_entrega_str:
                     errores_validacion.append("La fecha de entrega es obligatoria.")
                else:
                    try:
                        fecha_entrega = datetime.fromisoformat(fecha_entrega_str)
                        fecha_minima = datetime.now() + timedelta(hours=3)
                        if fecha_entrega.replace(microsecond=0) < fecha_minima.replace(microsecond=0):
                             errores_validacion.append("La fecha de entrega debe ser igual o posterior a la fecha y hora actual más 3 horas.")
                    except ValueError:
                         errores_validacion.append("El formato de la fecha de entrega es inválido.")

                # Fotos (obligatorio, min 1, max 5 archivos válidos)
                fotos_validas = [f for f in fotos_subidas if f and f.filename]
                if not (1 <= len(fotos_validas) <= 5):
                     errores_validacion.append("Debe subir entre 1 y 5 fotos válidas.")

                # --- Procesamiento si NO hay errores ---
                if not errores_validacion:
                    unidad_medida = 'm' if unidad_medida_str == 'meses' else 'a'

                    nuevo_aviso = AvisoAdopcion(
                        fecha_ingreso=datetime.now(),
                        comuna_id=comuna_id,
                        sector=sector or None,
                        nombre=nombre_contacto,
                        email=email_contacto,
                        celular=celular_contacto,
                        tipo=tipo_mascota,
                        cantidad=cantidad_int,
                        edad=edad_int,
                        unidad_medida=unidad_medida,
                        fecha_entrega=fecha_entrega,
                        descripcion=descripcion
                    )
                    db.add(nuevo_aviso)
                    db.flush()

                    for foto_subida in fotos_validas:
                        nombre_seguro = secure_filename(foto_subida.filename)
                        ruta_destino = os.path.join(app.config['UPLOAD_FOLDER'], nombre_seguro)
                        foto_subida.save(ruta_destino)
                        nueva_foto = Foto(
                            ruta_archivo=f"img/{nombre_seguro}",
                            nombre_archivo=nombre_seguro,
                            aviso_id=nuevo_aviso.id
                        )
                        db.add(nueva_foto)

                    for medio in contactos_seleccionados:
                        identificador = request.form.get(f"ID_{medio}", "").strip()
                        if identificador and 4 <= len(identificador) <= 50:
                             nuevo_contacto = ContactarPor(
                                 nombre=medio,
                                 identificador=identificador,
                                 aviso_id=nuevo_aviso.id
                             )
                             db.add(nuevo_contacto)

                    db.commit()
                    flash("¡Aviso de adopción agregado con éxito!", "success")
                    return jsonify({"success": True, "redirect": url_for('portada')})

                else: # Si hubo errores de validación
                    db.rollback()
                    print("--- ERRORES DE VALIDACIÓN DEL SERVIDOR ---")
                    print(errores_validacion)
                    print("--- DATOS RECIBIDOS ---")
                    print(request.form) # Imprime los datos de texto
                    print(request.files.getlist("foto")) # Imprime info de los archivos
                    return jsonify({"success": False, "message": "Errores de validación.", "errors": errores_validacion}), 400

            except Exception as e:
                db.rollback()
                print(f"Error al procesar el formulario: {e}")
                return jsonify({"success": False, "message": f"Ocurrió un error interno: {str(e)}"}), 500

    else: # Método GET
        with SessionLocal() as db:
            regiones = db.query(Region).order_by(Region.nombre).all()
        return render_template("agregar.html", regiones=regiones)

@app.route("/listado")
@app.route("/listado/<int:page>")
def listado(page=1):
    
    PER_PAGE = 5
    with SessionLocal() as db:
        total_avisos = db.query(AvisoAdopcion).count()
        total_pages = (total_avisos + PER_PAGE - 1) // PER_PAGE

        avisos_pagina_items = db.query(AvisoAdopcion)\
                                .options(joinedload(AvisoAdopcion.comuna), joinedload(AvisoAdopcion.fotos))\
                                .order_by(AvisoAdopcion.fecha_ingreso.desc())\
                                .limit(PER_PAGE)\
                                .offset((page - 1) * PER_PAGE)\
                                .all()

        paginacion = {
            "items": avisos_pagina_items,
            "page": page,
            "pages": total_pages,
            "has_prev": page > 1,
            "prev_num": page - 1 if page > 1 else None,
            "has_next": page < total_pages,
            "next_num": page + 1 if page < total_pages else None
        }
        # ---- LÍNEAS DE DEPURACIÓN (Para encontrar error en caso de que haya(lo pille del chat al no saber cual era mi error)) ----
        print("------- DEBUG START -------")
        print(f"Total items en paginacion['items']: {len(paginacion['items'])}")
        print(f"Tipo de paginacion['items']: {type(paginacion['items'])}")
        types_ok = True
        for index, item in enumerate(paginacion['items']):
            if not isinstance(item, AvisoAdopcion):
                print(f"ERROR: Elemento en índice {index} NO es AvisoAdopcion. Es: {type(item)}, Contenido: {item}")
                types_ok = False
                break # Detener al encontrar el primer error
        if types_ok and paginacion['items']:
            print("TODOS los elementos son de tipo AvisoAdopcion.")
            print(f"ID del primer elemento: {paginacion['items'][0].id}")
        elif not paginacion['items']:
            print("paginacion['items'] está vacío.")
        print("-------- DEBUG END --------")
        # ---- FIN LÍNEAS DE DEPURACIÓN ----
    return render_template("listado.html", avisos_pagina=paginacion)


@app.route("/info/<int:id>")
def info(id):
   
    with SessionLocal() as db:
        aviso = db.query(AvisoAdopcion)\
                .options(
                    joinedload(AvisoAdopcion.comuna).joinedload(Comuna.region),
                    joinedload(AvisoAdopcion.fotos),
                    joinedload(AvisoAdopcion.contactos),
                    joinedload(AvisoAdopcion.comentarios) # Añadido para cargar comentarios
                )\
                .filter(AvisoAdopcion.id == id)\
                .first()

    if aviso is None:
        return "Aviso no encontrado", 404

    # Los comentarios ya están cargados en aviso.comentarios debido al joinedload
    return render_template("infoadop.html", aviso=aviso)

@app.route("/api/comunas/<int:region_id>")
def api_comunas(region_id):
    
    with SessionLocal() as db:
        comunas = db.query(Comuna).filter(Comuna.region_id == region_id).order_by(Comuna.nombre).all()
        comunas_json = [{"id": c.id, "nombre": c.nombre} for c in comunas]
    return jsonify(comunas_json)

@app.route("/estadisticas")
def estadisticas():
    """Ruta para la página de Estadísticas (ahora solo renderiza el HTML base)."""
    # El JS se encargará de pedir los datos y dibujar los gráficos
    return render_template("estadisticas.html")


# --- TAREA 3 ---

@app.route("/api/stats/avisos_por_dia")
def api_stats_avisos_por_dia():
    """Devuelve datos para el gráfico de líneas: avisos por día."""
    with SessionLocal() as db:
        # Agrupa por fecha (ignorando la hora) y cuenta los avisos
        resultados = db.query(
                func.date(AvisoAdopcion.fecha_ingreso).label("fecha"), # Extrae solo la fecha
                func.count(AvisoAdopcion.id).label("cantidad")        # Cuenta los IDs
            )\
            .group_by(func.date(AvisoAdopcion.fecha_ingreso))\
            .order_by("fecha")\
            .all()

        # Formatea para JSON (Highcharts prefiere [timestamp, valor])
        # Convertimos la fecha a timestamp UNIX en milisegundos
        data_formateada = [
            [int(datetime.combine(row.fecha, datetime.min.time()).timestamp()) * 1000, row.cantidad]
            for row in resultados
        ]
    return jsonify(data_formateada)

@app.route("/api/stats/avisos_por_tipo")
def api_stats_avisos_por_tipo():
    """Devuelve datos para el gráfico de torta: total por tipo."""
    with SessionLocal() as db:
        resultados = db.query(
                AvisoAdopcion.tipo,
                func.count(AvisoAdopcion.id).label("cantidad")
            )\
            .group_by(AvisoAdopcion.tipo)\
            .all()

        
        data_formateada = [{"name": row.tipo.capitalize(), "y": row.cantidad} for row in resultados]
    return jsonify(data_formateada)

@app.route("/api/stats/avisos_por_mes")
def api_stats_avisos_por_mes():
    """Devuelve datos para el gráfico de barras: Gatos vs Perros por mes."""
    with SessionLocal() as db:
        resultados = db.query(
                extract('year', AvisoAdopcion.fecha_ingreso).label("year"),
                extract('month', AvisoAdopcion.fecha_ingreso).label("month"),
                AvisoAdopcion.tipo,
                func.count(AvisoAdopcion.id).label("cantidad")
            )\
            .group_by("year", "month", AvisoAdopcion.tipo)\
            .order_by("year", "month", AvisoAdopcion.tipo)\
            .all()

        # Formatea para JSON (Necesitamos agrupar por mes y separar por tipo)
        # Ejemplo: {'2025-10': {'gato': 5, 'perro': 3}, '2025-11': {...}}
        datos_por_mes = {}
        for row in resultados:
            mes_str = f"{int(row.year)}-{int(row.month):02d}" # Formato YYYY-MM
            if mes_str not in datos_por_mes:
                datos_por_mes[mes_str] = {'gato': 0, 'perro': 0}
            datos_por_mes[mes_str][row.tipo] = row.cantidad

        # Prepara para Highcharts (categorías y series separadas)
        meses = sorted(datos_por_mes.keys())
        gatos_data = [datos_por_mes[mes].get('gato', 0) for mes in meses]
        perros_data = [datos_por_mes[mes].get('perro', 0) for mes in meses]

        data_final = {
            "meses": meses,
            "gatos": gatos_data,
            "perros": perros_data
        }
    return jsonify(data_final)

@app.route("/api/avisos/<int:aviso_id>/comentarios", methods=["GET"])
def api_get_comentarios(aviso_id):
    """Devuelve los comentarios de un aviso específico en JSON."""
    with SessionLocal() as db:
        # Asegurarse que el aviso existe (opcional)
        aviso = db.query(AvisoAdopcion).filter(AvisoAdopcion.id == aviso_id).first()
        if not aviso:
            return jsonify({"error": "Aviso no encontrado"}), 404

        # Obtener comentarios ordenados por fecha (el modelo ya lo hace)
        comentarios = db.query(Comentario)\
                        .filter(Comentario.aviso_id == aviso_id)\
                        .order_by(Comentario.fecha.desc())\
                        .all()

        # Formatear para JSON
        comentarios_json = [
            {
                "id": c.id,
                "nombre": c.nombre,
                "texto": c.texto,
                # Formatear fecha a string legible (ISO 8601 es estándar)
                "fecha": c.fecha.isoformat() if c.fecha else None
            } for c in comentarios
        ]
    return jsonify(comentarios_json)


@app.route("/api/avisos/<int:aviso_id>/comentarios", methods=["POST"])
def api_post_comentario(aviso_id):
    """Recibe y guarda un nuevo comentario para un aviso."""
    with SessionLocal() as db:
        try:
            # Asegurarse que el aviso existe
            aviso = db.query(AvisoAdopcion).filter(AvisoAdopcion.id == aviso_id).first()
            if not aviso:
                return jsonify({"success": False, "message": "Aviso no encontrado"}), 404

            # Obtener datos del JSON enviado por fetch
            data = request.get_json()
            if not data:
                return jsonify({"success": False, "message": "No se recibieron datos JSON"}), 400

            nombre = data.get('nombre', '').strip()
            texto = data.get('texto', '').strip()

            # --- Validaciones del Servidor (Tarea 3) ---
            errores = []
            if not nombre or not (3 <= len(nombre) <= 80):
                errores.append("El nombre es obligatorio (3-80 caracteres).")
            if not texto or len(texto) < 5:
                errores.append("El texto del comentario es obligatorio (mínimo 5 caracteres).")
            # Texto VARCHAR(300) en SQL - añadir validación de longitud si es necesario
            if len(texto) > 300:
                 errores.append("El texto del comentario no puede exceder los 300 caracteres.")


            if errores:
                return jsonify({"success": False, "message": "Errores de validación.", "errors": errores}), 400

            # Crear y guardar el nuevo comentario
            nuevo_comentario = Comentario(
                nombre=nombre,
                texto=texto,
                aviso_id=aviso_id,
                fecha=datetime.now()
                
            )
            db.add(nuevo_comentario)
            db.commit()

            # Devolver éxito y el comentario recién creado (opcional, pero útil para JS)
            
            db.refresh(nuevo_comentario)
            comentario_json = {
                "id": nuevo_comentario.id,
                "nombre": nuevo_comentario.nombre,
                "texto": nuevo_comentario.texto,
                "fecha": nuevo_comentario.fecha.isoformat() if nuevo_comentario.fecha else None
            }
            return jsonify({"success": True, "message": "Comentario agregado.", "comentario": comentario_json}), 201 # 201 Created

        except Exception as e:
            db.rollback()
            print(f"Error al guardar comentario: {e}")
            return jsonify({"success": False, "message": f"Error interno al guardar comentario: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(debug=True)