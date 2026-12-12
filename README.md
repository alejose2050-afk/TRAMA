# TRAMA
## Plataforma Integral de Gestión y Articulación de Recursos Universitarios

> ### 📌 Nota para el Docente / Evaluación Académica
> **Profesor Rafael Barrios:** Aquí se encuentran implementadas y organizadas las condiciones previstas que colocó en el Classroom para el desarrollo del proyecto. Si de alguna manera esta primera fase se aprecia más desarrollada de lo pedido inicialmente, el motivo es porque estoy a punto de quedarme temporalmente sin computadora y quería dejar las cosas lo más adelantadas y estructuradas posible para poder migrarme a mi nuevo dispositivo prontamente. Ya que no tengo una fecha estimada exacta de cuándo me llega la nueva o cuándo me quedo sin mi computadora actual, quise dejar todo lo más adelantado posible para no tener problemas en el futuro con las próximas entregas.

---

## 1. Origen de TRAMA

**TRAMA** no surge como una idea aislada, sino como la **unión e integración armónica de tres ideas y vertientes de proyectos diferentes**, todas orientadas a resolver necesidades críticas de los **estudiantes universitarios**:

1. **Organización y Seguimiento de Tareas Estudiantiles:** La necesidad de los estudiantes universitarios de contar con un sistema ágil para la planificación de tareas académicas, asignación de responsabilidades en equipo y control de flujos de trabajo secuenciales.
2. **Administración y Control de Recursos:** La importancia de gestionar y optimizar recursos, presupuestos y activos de apoyo a las actividades universitarias, aportando trazabilidad, disponibilidad de inventario y orden administrativo.
3. **Coordinación de Proyectos y Trabajos de Grado:** La necesidad cotidiana de coordinar defensas de grado, prácticas de campo, subproyectos y disponer a tiempo de recursos tecnológicos y espacios físicos (como video beams, salas de conferencias y laboratorios) sin contratiempos.

La convergencia de estas tres ideas dio nacimiento a **TRAMA**: una plataforma centralizada que articula el préstamo de bienes institucionales, la validación docente y el respaldo integral a las iniciativas académicas de la comunidad universitaria.

---

## 2. Introducción

TRAMA es una plataforma web orientada a facilitar la organización de actividades académicas y la coordinación de recursos entre los miembros de la comunidad universitaria. Su propósito es centralizar la consulta de recursos, la gestión de solicitudes y el seguimiento de préstamos para el desarrollo de proyectos y prácticas estudiantiles.

Para guiar su construcción, se utiliza la **metodología de desarrollo en V**, siguiendo su ciclo estructurado para definir requisitos, arquitectura y diseño modular antes de pasar a la codificación.

---

## 3. Metodología de Desarrollo en V

```
  [1. Requisitos del Sistema]                 [Pruebas de Aceptación]
         \                                            /
      [2. Análisis del Sistema]               [Pruebas de Sistema]
             \                                    /
          [3. Diseño de Arquitectura]     [Pruebas de Integración]
                 \                            /
              [4. Diseño Modular]     [Pruebas Unitarias]
                     \                    /
                      [5. Punto Inflexión]
                               |
                        [6. Codificación]
```

<div align="center">
  <img src="docs/infografia_modelo_v.jpg" alt="Infografía TRAMA — Fases de desarrollo según el modelo en V" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
  <p><em>Infografía Metodológica: Fases de desarrollo según el Modelo en V de TRAMA.</em></p>
</div>

### 3.1. Análisis de Requisitos (*Requirement Gathering*)

En esta etapa se identificaron las necesidades operativas de los estudiantes y el cuerpo docente:

* **Registro, inicio de sesión y perfiles:** Identificación por correo institucional o personal, cédula, teléfono y facultad o departamento académico.
* **Administración de roles y permisos (RBAC):** Separación estricta de privilegios entre Administrador, Gestor, Usuario y Visitante.
* **Catálogo de recursos disponibles:** Inventario clasificado de equipos audiovisuales, laboratorios y espacios para actividades académicas.
* **Coordinación de solicitudes y préstamos:** Solicitud formal de equipos vinculada a proyectos y defensas de grado, con control de disponibilidad y aprobación docente.
* **Seguimiento del estado de solicitudes:** Trazabilidad en tiempo real (*Pendiente*, *Aprobado*, *Rechazado*, *Finalizado*).
* **Consola administrativa y auditoría:** Control total sobre las tablas de base de datos a través de una consola administrativa estructurada.

### 3.2. Análisis del Sistema (*System Analysis*)

La plataforma se concibe como un sistema modular interactivo donde convergen cuatro perfiles:

* **Administrador:** Supervisa la infraestructura del sistema, gestiona cuentas de usuario, audita transacciones y administra las tablas del modelo relacional.
* **Gestor (Docente / Coordinador):** Supervisa los recursos a su cargo y aprueba o rechaza solicitudes de préstamo para las actividades y proyectos de los estudiantes.
* **Usuario (Estudiante):** Consulta el catálogo de inventario disponible en el campus, solicita préstamos para sus proyectos o prácticas, y hace seguimiento de sus solicitudes.
* **Visitante:** Miembro de la comunidad o público interesado que consulta la oferta pública de recursos sin necesidad de iniciar sesión.

### 3.3. Diseño de Software y Arquitectura (*Software Design*)

TRAMA adopta una arquitectura cliente-servidor robusta, mantenible y desacoplada:

* **Backend:** Python 3.12 y Django 5.2, implementando controladores basados en vistas modulares, modelos relacionales y lógica de autenticación segura.
* **Base de Datos:** PostgreSQL 17, garantizando integridad referencial, transaccionalidad ACID y soporte para consultas concurrentes.
* **Interfaz de Usuario Central (Frontend Integrado):** Interfaz web unificada y responsiva sobre plantillas Django con sistema de diseño (*Design System*) basado en Vanilla CSS optimizado, tipografía moderna (*Plus Jakarta Sans*) y cromática profesional.
* **Capa Frontend Vite.js (Stack de Desarrollo):** Estructura de proyecto Vite.js + React 19 configurada en el repositorio (`frontend/`) para cumplir con las condiciones del stack y permitir expansiones progresivas a futuro sin duplicidad visual para el usuario.
* **Entorno de Contenedores:** Docker y Docker Compose para reproducibilidad exacta del entorno.
* **Control de Versiones:** Git con flujo de trabajo estructurado por ramas y convenciones de *Conventional Commits*.

### 3.4. Diseño de Módulos (*Module Design*)

El sistema se estructura en los siguientes módulos fundamentales:

1. **Usuarios y Autenticación (`users`):** Modelo `User` personalizado con roles nativos, relación uno-a-uno con modelo `Profile`, formularios validados y middleware de sesión.
2. **Recursos e Inventario (`resources`):** Catálogo de bienes (video beams, salas de cómputo, accesorios) con código institucional, ubicación y estado operativo.
3. **Solicitudes y Préstamos (`loans`):** Circuito de solicitud por horario, vinculación a proyectos académicos, validación docente y registro de entregas/devoluciones.
4. **Actividades y Proyectos:** Planificación de eventos académicos, jornadas, clases prácticas y defensas de grado estudiantiles.
5. **Consola Administrativa:** Panel Django Admin adaptado institucionalmente con filtros, búsquedas y permisos jerárquicos.

### 3.5. Punto de Inflexión y Codificación (*Coding*)

La construcción del código se ejecutó de forma incremental y verificada en cada etapa:

1. Orquestación del entorno de contenedores Docker (PostgreSQL 17 + Django 5.2).
2. Definición del modelo relacional de usuarios y roles universitarios.
3. Creación y ejecución de migraciones en la base de datos PostgreSQL.
4. Parametrización del panel administrativo de Django.
5. Maquetación del sistema de plantillas adaptativo según privilegios (RBAC).

---

## 4. Estado Actual: Fase 2 Implementada (DRF + JWT + Vite/React)

La **Fase 2 de TRAMA** evoluciona la plataforma hacia una arquitectura desacoplada con **APIs REST en Django REST Framework** y un **Frontend SPA en Vite.js + React 19**:

* [x] **Backend API REST (`users`, `resources`, `loans`):**
  * **Autenticación JWT (`djangorestframework-simplejwt`):** Endpoints `/api/auth/login/`, `/api/auth/refresh/`, `/api/auth/register/` (restringido de forma segura al rol Estudiante) y `/api/auth/me/`.
  * **Seguridad RBAC (`BasePermission`):** Permisos estrictos por rol (`IsAdminRole`, `IsManagerOrAdmin`) y prevención de escalamiento de privilegios.
  * **Inventario Real (`resources`):** Categorías y recursos universitarios persistentes en PostgreSQL 17, con fixture inicial `initial_resources.json`.
  * **Solicitudes y Préstamos (`loans`):** Validación transaccional de horarios (previene cruces de reservas) y acciones de flujo (`approve`, `reject`, `return`, `cancel`).
  * **Documentación Interactiva (`drf-spectacular`):** Esquema OpenAPI 3 y **Swagger UI** en `/api/docs/`.
* [x] **Frontend SPA con Vite.js y React 19 (Puerto `5173`):**
  * Catálogo público con búsqueda y filtro por categoría consumiendo `/api/resources/`.
  * Inicio de sesión, registro, edición de perfil y paneles adaptativos por rol (Estudiante, Gestor/Docente y Administrador) consumiendo las APIs de Django con renovación automática de tokens JWT.
  * Gestión de usuarios y roles integrada directamente en el panel del Administrador en React, eliminando la necesidad de exponer enlaces al panel de Django en la interfaz.
* [x] **Infraestructura Contenerizada (Docker):** Orquestación completa de `trama-db` (PostgreSQL 17), `trama-backend` (Django + DRF en `8000`) y `trama-frontend` (Vite + React en `5173`).

---

## 5. Cuentas de Prueba para Evaluación

Para facilitar la evaluación y demostración interactiva de los diferentes niveles de acceso y navegación basada en roles, se encuentran preconfiguradas las siguientes credenciales en la base de datos (con la contraseña unificada **`Trama2026`**):

| Rol del Sistema | Nombre del Titular | Correo Electrónico | Contraseña | Vistas y Capacidades Evaluables |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador** | Carlos Mendoza | `admin@gmail.com` | `Trama2026` | Consola global, creación de materias, gestión de usuarios/roles y supervisión general. |
| **Gestor / Docente** | Prof. Rafael Barrios | `docente@hotmail.com` | `Trama2026` | Materia **Desarrollo de aplicaciones 1**: inventario de su materia, asignación a alumnos y aprobación. |
| **Gestor / Docente** | Prof. Rina Duque | `rina.duque@gmail.com` | `Trama2026` | Materia **Gerencia y Mercadeo**: inventario de su materia, asignación a alumnos y aprobación. |
| **Estudiante** | Mariana Silva | `estudiante@gmail.com` | `Trama2026` | Inscripción a materias, solicitud de herramientas habilitadas y seguimiento de préstamos. |
| **Visitante** | *Público General* | *(Sin iniciar sesión)* | N/A | Vista informativa general, áreas de equipamiento y accesos a registro/login. |

---

## 6. Guía de Instalación y Ejecución con Docker

### Requisitos Previos
* [Docker Desktop](https://www.docker.com/) instalado y en ejecución.
* Git instalado en el sistema.

### Instrucciones de Ejecución

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/alejose2050-afk/TRAMA.git
   cd TRAMA
   ```

2. **Iniciar los servicios con Docker Compose:**
   ```bash
   docker compose up -d
   ```

3. **Verificar el estado de los contenedores:**
   ```bash
   docker compose ps
   ```
   *Deberá observar `trama-backend` (puerto `8000`), `trama-db` (puerto `5432`) y `trama-frontend` (puerto `5173`) en estado activo (`Up`).*

4. **Acceder a la plataforma y documentación:**
   * **Aplicación Web Principal (Vite.js + React):** [http://127.0.0.1:5173/](http://127.0.0.1:5173/)
   * **Documentación Interactiva de APIs (Swagger UI):** [http://127.0.0.1:8000/api/docs/](http://127.0.0.1:8000/api/docs/)
   * **Esquema OpenAPI:** [http://127.0.0.1:8000/api/schema/](http://127.0.0.1:8000/api/schema/)

5. **Detener los servicios cuando sea necesario:**
   ```bash
   docker compose down
   ```

---

## 7. Estructura del Proyecto

```text
trama-platform/
├── backend/                        # Backend en Python 3.13, Django 5.2 y Django REST Framework
│   ├── config/                     # Configuración central (DB, JWT, CORS, Swagger, Rutas)
│   ├── users/                      # App de Usuarios, Autenticación JWT y Permisos RBAC
│   │   ├── fixtures/               # Cuentas iniciales (initial_users.json)
│   │   ├── api_urls.py             # Endpoints /api/auth/ (login, refresh, register, me, manage)
│   │   ├── api_views.py            # Vistas REST de autenticación y gestión de roles
│   │   ├── permissions.py          # Clases de permisos por rol (Admin, Docente, Estudiante)
│   │   ├── serializers.py          # Validación segura de registro, perfil y tokens JWT
│   │   └── models.py               # Modelos User (AbstractUser) y Profile (OneToOne)
│   ├── resources/                  # App de Categorías, Materias e Inventario de Recursos
│   │   ├── fixtures/               # Categorías, materias y herramientas iniciales
│   │   ├── management/commands/    # Comando seed_initial_data (carga sin sobrescribir)
│   │   ├── models.py               # Modelos Category, Subject (Materias) y Resource
│   │   ├── serializers.py          # Validación de propiedad de materia por docente
│   │   └── views.py                # CRUD de recursos e inscripción de alumnos a materias
│   ├── loans/                      # App de Solicitudes, Asignaciones Docentes y Préstamos
│   │   ├── models.py               # Modelo LoanRequest y detección de cruces de horario
│   │   ├── serializers.py          # Validación de fechas, inscripción y disponibilidad
│   │   └── views.py                # Acciones seguras: approve, reject, return, assign, cancel
│   ├── static/                     # Estilos e identidad gráfica de respaldo
│   ├── templates/                  # Plantillas HTML originales (Fase 1)
│   ├── Dockerfile                  # Imagen Docker del backend
│   └── requirements.txt            # Dependencias Python (Django, DRF, SimpleJWT, Spectacular)
├── frontend/                       # Frontend SPA en Vite.js 8 y React 19
│   ├── public/                     # Recursos públicos (trama_logo.png)
│   ├── src/
│   │   ├── api/                    # Cliente HTTP con renovación JWT (client.js, services.js)
│   │   ├── components/             # Navbar, ProtectedRoute y Badges de estado
│   │   ├── context/                # Estado global de sesión (AuthContext.jsx)
│   │   ├── pages/                  # HomePage, CatalogPage, DashboardPage, Login, Register, Profile
│   │   ├── App.jsx                 # Enrutador React Router (rutas públicas y protegidas)
│   │   └── index.css               # Sistema de diseño visual de TRAMA
│   ├── Dockerfile                  # Imagen Docker Node 22 para Vite
│   ├── package.json                # Dependencias Frontend (React 19, React Router, Vite 8)
│   └── vite.config.js              # Servidor Vite en puerto 5173
├── docs/                           # Documentación técnica e infografías del proyecto
├── compose.yaml                    # Orquestación de contenedores (Postgres + Django + Vite)
└── README.md                       # Documentación general del proyecto
```

---

## 8. Estándares de Seguridad Implementados en las APIs

Para cumplir con los estándares de seguridad en el consumo de APIs entre Vite.js y Django REST Framework, se implementaron las siguientes capas:

1. **Autenticación Stateless con JWT (`djangorestframework-simplejwt`):** Emisión de `access_token` de corta duración y `refresh_token`, enviados mediante encabezado `Authorization: Bearer <token>` y renovados automáticamente por el cliente React.
2. **Control de Acceso Basado en Roles (RBAC en Servidor):** Clases `BasePermission` (`IsAdminRole`, `IsManagerOrAdmin`, `IsStudentRole`) verificadas en cada vista antes de ejecutar cualquier operación en PostgreSQL.
3. **Prevención de Escalamiento de Privilegios:** El endpoint público `/api/auth/register/` asigna de forma obligatoria el rol `user` (Estudiante), e impide modificar el campo `role` desde `/api/auth/me/`.
4. **Aislamiento por Materia Académica:** Cada docente solo puede crear, editar o aprobar préstamos de herramientas asociadas a las materias que tiene asignadas (`Subject.teacher`), y los estudiantes solo pueden solicitar recursos de materias en las que estén inscritos.
5. **Integridad Transaccional y Control de Horarios:** Uso de `transaction.atomic()` con bloqueo de fila (`select_for_update()`) al aprobar solicitudes para impedir reservas duplicadas o solapadas en el mismo horario.
6. **Política CORS Explícita (`django-cors-headers`):** Restricción de orígenes cruzados únicamente al cliente autorizado en desarrollo (`localhost:5173` / `127.0.0.1:5173`) y manejo de credenciales por variables de entorno (`.env` excluido en `.gitignore`).

---

## 9. Organización y Flujo de Trabajo

El desarrollo se gestiona de forma incremental:
* La rama **`main`** alberga las versiones estables y verificadas del software.
* Se utilizan ramas de funcionalidad (*feature branches*) para el desarrollo de módulos específicos.
* Cada cambio significativo se documenta mediante commits concisos y verificación en contenedores.

---

## 10. Objetivo de la Metodología

La aplicación sistemática de la **metodología de desarrollo en V** garantiza la correspondencia directa entre los requisitos levantados, la arquitectura tecnológica, el código implementado y las futuras fases de pruebas unitarias y de integración. De esta manera, se asegura la construcción de una plataforma estable, segura, escalable y estrechamente vinculada a las necesidades operativas de la comunidad universitaria.
