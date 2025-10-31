# 📝 Registro de Cambios

## [1.2.0] - 2025-10-31

### 🔒 Seguridad
- **Eliminado riesgo de XSS**: Refactorizado código para usar construcción segura del DOM
  - Reemplazado `innerHTML` con `document.createElement()` y `textContent`
  - `crearTarjetaPersonaje()` ahora construye elementos de forma segura
  - `crearTarjetaFavorito()` ahora construye elementos de forma segura
  - Todos los datos externos se insertan usando `textContent` o `createTextNode()`
  - Previene inyección de código malicioso a través de nombres o descripciones

### 🔧 Mejoras de Código
- Mejor separación de responsabilidades en la creación de elementos
- Código más robusto y mantenible
- Validación de datos antes de insertar en el DOM

### 📚 Mejores Prácticas
- Implementación de construcción segura del DOM
- Uso de `textContent` en lugar de `innerHTML` para datos externos
- Protección contra ataques XSS (Cross-Site Scripting)

---

## [1.1.3] - 2025-10-31

### 🐛 Correcciones Críticas
- **Fix de selección incorrecta de favoritos**: Corregido bug donde al hacer clic en "Agregar a Favoritos" se seleccionaba el primer personaje en lugar del correcto
  - Causa: Uso de `onclick` inline que no capturaba correctamente el ID en el scope
  - Solución: Reemplazado `onclick` por `addEventListener` con closures
  - Afectaba a `crearTarjetaPersonaje()` y `crearTarjetaFavorito()`

### 🔧 Mejoras de Código
- Implementado patrón de event listeners con closures
- Mejor separación entre HTML y JavaScript
- Código más mantenible y debuggeable

### 📚 Documentación
- Agregada sección en `NOTAS_DIDACTICAS.md` explicando:
  - Problemas con `onclick` inline
  - Ventajas de `addEventListener`
  - Concepto de closures en JavaScript
- Actualizado `EJEMPLOS_CODIGO.md` con la nueva implementación

---

## [1.1.2] - 2025-10-31

### 🐛 Correcciones
- **Fix de doble barra en URLs**: Corregido problema de doble barra `//` en URLs de imágenes
  - La API devuelve `portrait_path` con barra inicial (ej: `/character/1.webp`)
  - `CDN_URL` termina con barra: `https://cdn.thesimpsonsapi.com/500/`
  - Resultado incorrecto: `https://cdn.thesimpsonsapi.com/500//character/1.webp` ❌
  - Solución: Remover barra inicial de `portrait_path` antes de concatenar
  - Resultado correcto: `https://cdn.thesimpsonsapi.com/500/character/1.webp` ✅

### 🔧 Mejoras
- Función `construirUrlImagen()` ahora maneja ambos formatos:
  - Con barra inicial: `/character/1.webp`
  - Sin barra inicial: `character/1.webp`

### 📚 Documentación
- Actualizado `EJEMPLOS_CODIGO.md` con ejemplos de ambos casos
- Agregados comentarios explicativos sobre el manejo de barras

---

## [1.1.1] - 2025-10-31

### 🐛 Correcciones
- **Fix crítico**: Corregido el campo de imagen de `image` a `portrait_path`
  - La API devuelve la ruta de la imagen en `portrait_path`, no en `image`
  - Actualizado `crearTarjetaPersonaje()` para usar `personaje.portrait_path`
  - Actualizado `crearTarjetaFavorito()` para usar `personaje.portrait_path`
  - Actualizada documentación en `EJEMPLOS_CODIGO.md`

### 📚 Documentación
- Corregidos ejemplos de código para usar `portrait_path`
- Agregados comentarios explicativos sobre la propiedad correcta

---

## [1.1.0] - 2025-10-31

### ✨ Mejoras
- **Optimización de imágenes con CDN**: Implementado el uso del CDN de The Simpsons API para carga más rápida de imágenes
  - URL del CDN: `https://cdn.thesimpsonsapi.com/500/`
  - Formato WebP para mejor compresión (25-35% más pequeño que JPEG/PNG)
  - Función helper `construirUrlImagen()` para construir URLs dinámicamente
  - Soporte para URLs completas y relativas

### 📚 Documentación
- Agregada sección sobre CDN en `README.md`
- Nueva sección "Optimización de Imágenes con CDN" en `EJEMPLOS_CODIGO.md`
- Explicación de ventajas del formato WebP
- Ejemplos de uso de la función `construirUrlImagen()`

### 🔧 Cambios Técnicos
- Nueva constante `CDN_URL` en `index.js`
- Nueva función `construirUrlImagen(imageUrl)` para construir URLs del CDN
- Actualizado `crearTarjetaPersonaje()` para usar CDN
- Actualizado `crearTarjetaFavorito()` para usar CDN

### 🎯 Beneficios
- ⚡ Carga más rápida de imágenes
- 🌍 Mejor disponibilidad global
- 📉 Menor uso de ancho de banda
- 💾 Mejor aprovechamiento de caché del navegador

---

## [1.0.0] - 2025-10-31

### 🎉 Lanzamiento Inicial
- Implementación completa del Trabajo Práctico 5
- 6 peticiones simultáneas con Promise.all()
- Visualización de personajes (nombre, imagen, ocupación)
- Botón "Cargar Nuevos Personajes"
- Loader animado
- Manejo robusto de errores
- Filtro de búsqueda por nombre
- Sistema de favoritos con localStorage
- UI/UX profesional y responsive
- Documentación completa
