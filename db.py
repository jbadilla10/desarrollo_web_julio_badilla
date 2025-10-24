# db.py

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models.models import Base 

# --- Configuración de la Base de Datos ---
# Credenciales 
DB_NAME = "tarea2"
DB_USERNAME = "cc5002"
DB_PASSWORD = "programacionweb"
DB_HOST = "localhost"
DB_PORT = 3306 # Puerto estándar de MySQL 

# URL de conexión para SQLAlchemy (formato: dialecto+driver://usuario:contraseña@host:puerto/basedatos)
DATABASE_URL = f"mysql+pymysql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# --- Motor y Sesión de SQLAlchemy ---


engine = create_engine(DATABASE_URL, echo=False, future=True)

# Crear una fábrica de sesiones (SessionLocal)
# Esta clase se usará para crear instancias de sesión individuales
SessionLocal = sessionmaker(bind=engine)


