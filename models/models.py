# models/models.py

# Importamos TIMESTAMP y func para el valor por defecto de la fecha
from sqlalchemy import Column, Integer, String, Enum as SQLAlchemyEnum, DateTime, Text, ForeignKey, TIMESTAMP
from sqlalchemy.sql import func # Para func.now()
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

# --- Modelos ORM ---

class Region(Base):
    __tablename__ = "region"
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(200), nullable=False)
    comunas = relationship("Comuna", back_populates="region")

    def __repr__(self):
        return f"<Region(id={self.id}, nombre='{self.nombre}')>"

class Comuna(Base):
    __tablename__ = "comuna"
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(200), nullable=False)
    region_id = Column(Integer, ForeignKey("region.id"), nullable=False)
    region = relationship("Region", back_populates="comunas")
    avisos = relationship("AvisoAdopcion", back_populates="comuna")

    def __repr__(self):
        return f"<Comuna(id={self.id}, nombre='{self.nombre}', region_id={self.region_id})>"

class AvisoAdopcion(Base):
    __tablename__ = "aviso_adopcion"
    id = Column(Integer, primary_key=True, autoincrement=True)
    fecha_ingreso = Column(DateTime, nullable=False)
    comuna_id = Column(Integer, ForeignKey("comuna.id"), nullable=False)
    sector = Column(String(100), nullable=True)
    nombre = Column(String(200), nullable=False)
    email = Column(String(100), nullable=False)
    celular = Column(String(15), nullable=True)
    tipo = Column(SQLAlchemyEnum("gato", "perro", name="tipo_mascota_enum"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    edad = Column(Integer, nullable=False)
    unidad_medida = Column(SQLAlchemyEnum("a", "m", name="unidad_medida_enum"), nullable=False)
    fecha_entrega = Column(DateTime, nullable=False)
    descripcion = Column(Text, nullable=True)

    comuna = relationship("Comuna", back_populates="avisos")
    fotos = relationship("Foto", back_populates="aviso", cascade="all, delete-orphan")
    contactos = relationship("ContactarPor", back_populates="aviso", cascade="all, delete-orphan")

   
    comentarios = relationship("Comentario", back_populates="aviso", cascade="all, delete-orphan", order_by="Comentario.fecha.desc()") # Ordenar por fecha descendente

    def __repr__(self):
        return f"<AvisoAdopcion(id={self.id}, tipo='{self.tipo}', nombre_contacto='{self.nombre}')>"

class Foto(Base):
    __tablename__ = "foto"
    id = Column(Integer, primary_key=True, autoincrement=True)
    aviso_id = Column(Integer, ForeignKey("aviso_adopcion.id"), nullable=False)
    ruta_archivo = Column(String(300), nullable=False)
    nombre_archivo = Column(String(300), nullable=False)
    aviso = relationship("AvisoAdopcion", back_populates="fotos")

    def __repr__(self):
        return f"<Foto(id={self.id}, nombre_archivo='{self.nombre_archivo}', aviso_id={self.aviso_id})>"

class ContactarPor(Base):
    __tablename__ = "contactar_por"
    id = Column(Integer, primary_key=True, autoincrement=True)
    aviso_id = Column(Integer, ForeignKey("aviso_adopcion.id"), nullable=False)
    nombre = Column(SQLAlchemyEnum("whatsapp", "telegram", "X", "instagram", "tiktok", "otra", name="medio_contacto_enum"), nullable=False)
    identificador = Column(String(150), nullable=False)
    aviso = relationship("AvisoAdopcion", back_populates="contactos")

    def __repr__(self):
     return f"<ContactarPor(id={self.id}, nombre='{self.nombre}', identificador='{self.identificador}', aviso_id={self.aviso_id})>"


class Comentario(Base):
    """Modelo para la tabla comentario."""
    __tablename__ = "comentario"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(80), nullable=False) # Según tabla-comentario.sql
    texto = Column(String(300), nullable=False) # Según tabla-comentario.sql (VARCHAR(300))
    # Usamos TIMESTAMP con server_default=func.now() para que la BD ponga la fecha automáticamente
    fecha = Column(TIMESTAMP, nullable=False, server_default=func.now())
    aviso_id = Column(Integer, ForeignKey("aviso_adopcion.id"), nullable=False)

    # Relación muchos-a-uno con AvisoAdopcion
    aviso = relationship("AvisoAdopcion", back_populates="comentarios")

    def __repr__(self):
        return f"<Comentario(id={self.id}, nombre='{self.nombre}', aviso_id={self.aviso_id})>"