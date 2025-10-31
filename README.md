# 🍩 Galería de Personajes de Los Simpsons

**Desarrollo Software - Frontend - Trabajo Práctico 5**

Aplicación web interactiva que muestra una galería de personajes aleatorios de Los Simpsons, consumiendo la API pública de The Simpsons.

## 📋 Características Implementadas

### Requisitos Principales ✅
- ✅ **6 peticiones simultáneas** usando `Promise.all()` para cargar personajes en paralelo
- ✅ **Visualización de datos**: Nombre, imagen y primera ocupación de cada personaje
- ✅ **Botón "Cargar Nuevos Personajes"** que refresca la galería con personajes aleatorios
- ✅ **Loader animado** mientras se cargan los datos
- ✅ **Manejo robusto de errores** con mensajes apropiados al usuario

### Funcionalidades Bonus ⭐
- ✅ **Filtro de búsqueda** por nombre de personaje en tiempo real
- ✅ **Sistema de favoritos** con persistencia en `localStorage`
- ✅ **Interfaz moderna** con diseño responsive y animaciones suaves
- ✅ **Validación de IDs** para evitar consultar personajes fuera del rango (1-1182)

## 🚀 Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Estilos modernos con gradientes, animaciones y diseño responsive
- **JavaScript ES6+**: 
  - `async/await` para operaciones asíncronas
  - `Promise.all()` para peticiones paralelas
  - `fetch API` para consumo de la API REST
  - `localStorage` para persistencia de datos

## 📡 API Utilizada

**The Simpsons API**: `https://thesimpsonsapi.com/api/characters/{id}`

- Rango de IDs válidos: 1 - 1182
- Respuesta 404 para IDs fuera de rango (manejado correctamente)
- **CDN de imágenes**: `https://cdn.thesimpsonsapi.com/500/` para carga optimizada
- **Campo de imagen**: La API devuelve `portrait_path` con la ruta relativa (ej: `"character/1.webp"`)

## 🎯 Conceptos Aplicados

### 1. Peticiones Paralelas con Promise.all()
```javascript
const promesas = ids.map(id => obtenerPersonaje(id));
const resultados = await Promise.all(promesas);
```

### 2. Manejo de Errores
- Try-catch en funciones asíncronas
- Validación de respuestas HTTP
- Filtrado de resultados nulos
- Mensajes de error al usuario

### 3. Async/Await
- Código más legible y mantenible
- Manejo secuencial de operaciones asíncronas
- Control de flujo simplificado

### 4. LocalStorage
- Persistencia de favoritos entre sesiones
- Serialización/deserialización con JSON
- Manejo de errores en operaciones de storage

## 📁 Estructura del Proyecto

```
DS-FE-TP5/
├── index.html          # Estructura HTML
├── styles.css          # Estilos y animaciones
├── index.js            # Lógica de la aplicación
└── README.md           # Documentación
```

## 💡 Cómo Usar

1. Abre `index.html` en tu navegador
2. La aplicación cargará automáticamente 6 personajes aleatorios
3. Usa el buscador para filtrar personajes por nombre
4. Haz clic en "⭐ Agregar a Favoritos" para guardar personajes
5. Haz clic en "🔄 Cargar Nuevos Personajes" para ver otros personajes
6. Tus favoritos se guardarán automáticamente

## 🎨 Características de UI/UX

- **Diseño moderno** con gradientes y efectos glassmorphism
- **Animaciones suaves** en hover y transiciones
- **Responsive design** adaptado a móviles, tablets y desktop
- **Loader visual** con spinner animado
- **Feedback inmediato** en todas las interacciones
- **Accesibilidad** con atributos alt en imágenes y lazy loading

## 🔧 Funciones Principales

| Función | Descripción |
|---------|-------------|
| `cargarPersonajes()` | Ejecuta múltiples peticiones con Promise.all() |
| `obtenerPersonaje()` | Fetch individual con manejo de errores |
| `renderizarPersonajes()` | Actualiza el DOM con las tarjetas |
| `filtrarPersonajes()` | Búsqueda en tiempo real |
| `toggleFavorito()` | Agrega/quita de favoritos |
| `guardarFavoritosEnLocalStorage()` | Persistencia de datos |

## 📚 Aprendizajes Clave

1. **Operaciones asíncronas en paralelo** mejoran el rendimiento
2. **Manejo robusto de errores** es esencial en aplicaciones reales
3. **LocalStorage** permite persistencia sin backend
4. **Código modular** facilita el mantenimiento
5. **UI/UX cuidado** mejora la experiencia del usuario

## 🎓 Buenas Prácticas Aplicadas

- ✅ Código comentado y documentado
- ✅ Nombres de variables descriptivos
- ✅ Funciones pequeñas y específicas
- ✅ Separación de responsabilidades
- ✅ Manejo de casos edge (IDs inválidos, errores de red)
- ✅ Validación de datos antes de renderizar
- ✅ Optimización con lazy loading de imágenes

## 🐛 Manejo de Errores

La aplicación maneja correctamente:
- ❌ Personajes no encontrados (404)
- ❌ Errores de red
- ❌ IDs fuera de rango
- ❌ Respuestas inválidas de la API
- ❌ Errores en localStorage

---

**Desarrollado como parte del curso de Desarrollo de Software - Frontend**
