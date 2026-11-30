# Especificación del Proyecto — ABDUSCANUS FORCE (SDD)

## 1. Visión General
**ABDUSCANUS FORCE** (*TRAIN SMART. MOVE STRONG.*) es una aplicación web de entrenamiento personal seguro y educativo para 1.º de Bachillerato, desarrollada con metodología Spec-Driven Development (SDD). Permite registrar un perfil local personalizado, generar rutinas adaptadas mediante IA (Gemini) o Modo Demo, controlar descansos con cronómetro real y registrar progreso real en `localStorage`.

---

## 2. Sistema de Bienvenida, Registro y Perfil Personal

### 2.1 Pantalla de Bienvenida y Registro Inicial
- Visible automáticamente cuando no existe un perfil válido en `localStorage`.
- Título: `"WELCOME TO ABDUSCANUS FORCE"`
- Subtítulo: `"Tu entrenamiento. Tu ritmo. Tu progreso."`
- Indicador de progreso del formulario basado en campos obligatorios completados.
- Acción principal: `"CREAR PERFIL"` (creación instantánea en cliente sin llamada a Gemini).
- Tras crear el perfil: breve pantalla/animación de bienvenida (`"BIENVENIDO, {nombre}"`) y transición al Dashboard principal.

### 2.2 Campos y Validaciones del Perfil
1. **Nombre de usuario** (obligatorio): 3–20 caracteres; solo letras, números y guion bajo (`_`).
2. **Edad** (obligatoria): número entero válido entre 10 y 100 años. Si es menor de 18 años, activa recomendaciones adaptadas para menores (sin entrenamiento extremo, sin cargas máximas y sin objetivos de apariencia).
3. **Peso en kg** (opcional): si se introduce, debe ser un número positivo entre 25 y 300 kg. Nunca obligatorio, nunca juzgado y nunca usado para calorías, IMC, pérdida de peso, porcentaje graso ni cargas máximas.
4. **Nivel de experiencia deportiva** (obligatorio):
   - `Estoy empezando`
   - `Tengo algo de experiencia`
   - `Entreno habitualmente`
5. **Actividad física habitual** (obligatorio):
   - `Muy poca actividad`
   - `Actividad ocasional`
   - `Actividad frecuente`
6. **Tipo de entrenamiento preferido** (obligatorio):
   - `Gimnasio`
   - `Casa`
   - `Running`
   - `Variado`

### 2.3 Privacidad y Gestión del Perfil ("Mi perfil")
- Almacenamiento privado en la nube (Firebase Cloud Firestore) vinculado al `uid` autenticado del usuario.
- Las contraseñas se gestionan exclusivamente mediante Firebase Authentication y nunca se almacenan en `localStorage` ni en Firestore.
- Edición completa de nombre de usuario, edad (opcional), nivel de experiencia, actividad habitual, entrenamiento preferido y preferencias generales con botones `"Guardar cambios"` y `"Cancelar cambios"`.
- Botón `"Cerrar sesión"` y opción `"BORRAR DATOS DE CUENTA"` con confirmación explícita.

---

## 3. Generación de Rutinas Personalizada (`generateWorkout()`)

### 3.1 Contexto Recibido
`generateWorkout()` recibe y utiliza:
- Datos del perfil: `nombreUsuario`, `edad` (si el usuario la ha proporcionado), `nivelDeportivo`, `actividadHabitual`, `entrenamientoPreferido`, `preferenciasEntrenamiento`.
- Parámetros de la sesión: `tipoRutina`, `tiempoDisponible`, `materialDisponible`, `objetivo`, `preferenciasOpcionales` (máx. 200 caracteres).

### 3.2 Reglas del Entrenador IA (Gemini)
- Adaptar complejidad y progresión a `nivelDeportivo`, `actividadHabitual` y `edad` (cuando esté disponible).
- Si el usuario es menor de edad (`edad < 18`), evitar entrenamiento extremo, cargas máximas o ejercicios que requieran supervisión especializada.
- Prohibido comentar el cuerpo o peso del usuario, calcular calorías o proponer dietas/adelgazamiento.
- Respetar estrictamente material, tiempo máximo y devolución en formato JSON estructurado.

---

## 4. Casos de Prueba Verificables
- **TEST 1–4 (Autenticación y Perfil)**: Registro con correo/contraseña, inicio de sesión, recuperación de contraseña, error claro ante credenciales inválidas o correo duplicado, edición de perfil con edad opcional.
- **TEST 5–6 (Personalización)**: Perfil principiante adapta rutina; edición en *Mi perfil* actualiza dashboard y próximas rutinas.
- **TEST 7–9 (Persistencia y aislamiento en la nube)**: Recarga e inicio de sesión restauran perfil, rutinas, favoritas, historial, objetivos y notas desde Firestore; reglas de seguridad impiden el acceso entre distintos UID.
- **TEST 10 (Menor de edad)**: Si se proporciona edad < 18, adapta consejos y seguridad priorizando técnica y recuperación.

---

## 5. Sección «Nutrición»
- Accesible desde el menú principal (`Sidebar` y `Navbar`).
- Selectores interactivos:
  - **Día de entrenamiento**: Lunes a Domingo.
  - **Tipo de entrenamiento**: Gimnasio, Cardio, Carrera, Movilidad o Entrenamiento en casa.
  - **Momento del ejercicio**: Mañana, Tarde o Noche.
- Genera recomendaciones educativas generales de hidratación, ideas de **Desayunos**, **Comidas**, **Meriendas**, **Cenas** y opciones prácticas para **Antes y después de entrenar** adaptadas al tipo de actividad, momento del día y día seleccionado.
- Principios obligatorios: alimentación variada y equilibrada sin alimentos prohibidos, sin conteo de calorías/macros, sin objetivos de pérdida de peso ni suplementos, sin usar el peso corporal del perfil, sin afirmar revisión por nutricionista y recomendando consultar a un profesional cualificado ante alergias o necesidades médicas.

---

## 6. Cuentas de Usuario, Nube (Firestore), Progreso Mensual y Bloc de Notas
- **Autenticación real (Firebase Auth)**:
  - Pantalla inicial profesional con pestañas `"Crear cuenta"` e `"Iniciar sesión"`, además de recuperación de contraseña por correo (`sendPasswordResetEmail`).
  - Persistencia segura de sesión (`onAuthStateChanged`) y cierre de sesión con limpieza completa del estado en memoria.
- **Sincronización automática en Cloud Firestore (`/users/{uid}`)**:
  - **Perfil**: `/users/{uid}` (nombre, correo, edad opcional, experiencia, actividad habitual, entrenamiento preferido, preferencias, objetivo personal, meta mensual).
  - **Rutinas**: `/users/{uid}/workouts/{workoutId}` (rutinas generadas guardadas automáticamente, ejercicios, fecha, estado `isFavorite`, progreso y estado `completada`).
  - **Progreso**: `/users/{uid}/activity/{activityId}` (sesiones reales completadas con `monthKey` `YYYY-MM`, seguimiento mensual y objetivos personales editables).
  - **Bloc de notas**: `/users/{uid}/notes/{noteId}` (creación, búsqueda, edición y borrado de notas personales con `title`, `content`, `createdAt` y `updatedAt`).

---

## 7. Versión Móvil, PWA y Vista Dual (Escritorio + Móvil)
- **Vista dual interactiva en escritorio (`DualViewBar`)**:
  - Disponible en pantallas de escritorio (`lg+`) desde la barra superior de **Modo de pantalla** y dentro de **Ajustes**.
  - Permite alternar entre tres modos:
    - **Escritorio**: vista completa con barra lateral (`Sidebar`).
    - **Móvil**: vista previa centrada en un marco móvil interactivo con selector de ancho (`360px`, `390px` y `430px`).
    - **Doble vista**: visualización simultánea lado a lado de la versión de **Escritorio** y la versión **Móvil** interactiva (`/?mobilePreview=1`), sincronizando sección activa, tema oscuro, color eléctrico y estado de acceso mediante `postMessage` y Firestore en tiempo real.
  - Incluye acción rápida **"Copiar enlace móvil"** para abrir la aplicación directamente desde cualquier teléfono.
- **Diseño móvil universal y PWA**:
  - Adaptación automática en smartphones y tablets (`100dvh`, áreas seguras `env(safe-area-inset-*)`, barra inferior de 5 pestañas, menú desplegable desplazable en horizontal y prevención de zoom automático en campos en iOS).
  - Soporte **PWA** instalable (`manifest.webmanifest`, service worker e indicador sin conexión) compatible con Android, iPhone/iPad (Safari) y escritorio.

