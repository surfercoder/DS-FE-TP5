# 📚 Notas Didácticas - Trabajo Práctico 5

## 🎯 Objetivos de Aprendizaje

Este trabajo práctico está diseñado para que los alumnos comprendan y apliquen:

1. **Programación asíncrona** con async/await
2. **Peticiones HTTP paralelas** con Promise.all()
3. **Consumo de APIs REST**
4. **Manejo de errores** en operaciones asíncronas
5. **Manipulación del DOM** de forma dinámica
6. **Persistencia de datos** con localStorage

---

## 🔑 Conceptos Clave Explicados

### 1. Promise.all() - Peticiones Paralelas

#### ¿Por qué usar Promise.all()?

**Sin Promise.all() (Secuencial - LENTO):**
```javascript
// Esto tarda 6 segundos si cada petición tarda 1 segundo
const personaje1 = await fetch(url1); // 1 seg
const personaje2 = await fetch(url2); // 1 seg
const personaje3 = await fetch(url3); // 1 seg
const personaje4 = await fetch(url4); // 1 seg
const personaje5 = await fetch(url5); // 1 seg
const personaje6 = await fetch(url6); // 1 seg
// Total: 6 segundos
```

**Con Promise.all() (Paralelo - RÁPIDO):**
```javascript
// Esto tarda solo 1 segundo porque todas las peticiones se hacen al mismo tiempo
const promesas = [
    fetch(url1),
    fetch(url2),
    fetch(url3),
    fetch(url4),
    fetch(url5),
    fetch(url6)
];
const resultados = await Promise.all(promesas);
// Total: 1 segundo (el tiempo de la petición más lenta)
```

#### Implementación en el proyecto:

```javascript
async function cargarPersonajes(ids) {
    // 1. Crear un array de promesas
    const promesas = ids.map(id => obtenerPersonaje(id));
    
    // 2. Ejecutar todas en paralelo y esperar a que todas terminen
    const resultados = await Promise.all(promesas);
    
    // 3. Filtrar resultados válidos
    const personajesValidos = resultados.filter(p => p !== null);
    
    return personajesValidos;
}
```

**Ventajas:**
- ⚡ Mucho más rápido
- 🎯 Código más limpio
- 📦 Todas las respuestas llegan juntas

**Desventajas:**
- ⚠️ Si una promesa falla, todas fallan (se puede manejar con try-catch)

---

### 2. Async/Await - Código Asíncrono Legible

#### Antes (con callbacks - "Callback Hell"):
```javascript
fetch(url)
    .then(response => response.json())
    .then(data => {
        console.log(data);
        fetch(otroUrl)
            .then(response => response.json())
            .then(otroData => {
                console.log(otroData);
                // Más anidamiento...
            });
    });
```

#### Ahora (con async/await):
```javascript
async function obtenerDatos() {
    const response = await fetch(url);
    const data = await response.json();
    console.log(data);
    
    const otraResponse = await fetch(otroUrl);
    const otroData = await otraResponse.json();
    console.log(otroData);
}
```

**Mucho más legible y fácil de mantener!**

---

### 3. Manejo de Errores en Operaciones Asíncronas

#### Patrón try-catch-finally:

```javascript
async function obtenerPersonaje(id) {
    try {
        // Intentar hacer la petición
        const response = await fetch(`${API_URL}${id}`);
        
        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            if (response.status === 404) {
                console.warn(`Personaje ${id} no encontrado`);
                return null;
            }
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        // Capturar cualquier error (red, parsing, etc.)
        console.error(`Error al obtener personaje ${id}:`, error);
        return null;
        
    } finally {
        // Este código se ejecuta siempre, haya error o no
        // Útil para limpiar recursos, ocultar loaders, etc.
    }
}
```

#### Tipos de errores a manejar:

1. **Errores de red**: No hay conexión a internet
2. **Errores HTTP**: 404, 500, etc.
3. **Errores de parsing**: JSON inválido
4. **Errores de lógica**: Datos en formato inesperado

---

### 4. Fetch API - Consumo de APIs REST

#### Anatomía de una petición fetch:

```javascript
// 1. Hacer la petición
const response = await fetch(url);

// 2. Verificar el status
if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
}

// 3. Parsear la respuesta
const data = await response.json();

// 4. Usar los datos
console.log(data);
```

#### Propiedades importantes de Response:

```javascript
response.ok          // true si status 200-299
response.status      // Código de status (200, 404, 500, etc.)
response.statusText  // Texto del status ("OK", "Not Found", etc.)
response.json()      // Parsea el body como JSON
response.text()      // Obtiene el body como texto
```

#### ⚠️ Importante: Estructura de la API

La API de The Simpsons devuelve los datos con esta estructura:

```javascript
{
    "_id": 1,
    "name": "Homer Simpson",
    "occupation": ["Nuclear Safety Inspector"],
    "portrait_path": "character/1.webp",  // ← Campo correcto para la imagen
    // ... otros campos
}
```

**Nota crítica**: La ruta de la imagen está en `portrait_path`, no en `image`. Esta es una ruta relativa que debe combinarse con el CDN:

```javascript
// ❌ INCORRECTO
const imagenUrl = personaje.image;  // undefined

// ✅ CORRECTO
const imagenUrl = construirUrlImagen(personaje.portrait_path);
// Resultado: "https://cdn.thesimpsonsapi.com/500/character/1.webp"
```

#### ⚠️ Problema Común: Doble Barra en URLs

Al construir URLs concatenando strings, es común encontrar el problema de la **doble barra**:

```javascript
// Problema:
const CDN_URL = 'https://cdn.thesimpsonsapi.com/500/';  // Termina con /
const portraitPath = '/character/1.webp';                // Comienza con /

// ❌ Concatenación directa produce doble barra
const urlIncorrecta = CDN_URL + portraitPath;
// "https://cdn.thesimpsonsapi.com/500//character/1.webp" ❌

// ✅ Solución: Remover la barra inicial del path
const path = portraitPath.startsWith('/') 
    ? portraitPath.substring(1)  // Remueve el primer carácter
    : portraitPath;
const urlCorrecta = CDN_URL + path;
// "https://cdn.thesimpsonsapi.com/500/character/1.webp" ✅
```

**Lección importante**: Al trabajar con URLs y concatenación de strings, siempre verificar:
1. ¿Qué caracteres tiene al final el string base?
2. ¿Qué caracteres tiene al inicio el string que concateno?
3. ¿Necesito agregar o remover caracteres para evitar duplicados?

---

### 5. LocalStorage - Persistencia de Datos

#### ¿Qué es localStorage?

Es un almacenamiento del navegador que permite guardar datos que persisten incluso después de cerrar el navegador.

#### Operaciones básicas:

```javascript
// Guardar datos (solo acepta strings)
localStorage.setItem('clave', 'valor');

// Obtener datos
const valor = localStorage.getItem('clave');

// Eliminar un dato
localStorage.removeItem('clave');

// Limpiar todo
localStorage.clear();
```

#### Guardar objetos (requiere JSON):

```javascript
// Guardar
const favoritos = [{id: 1, nombre: "Homer"}, {id: 2, nombre: "Marge"}];
localStorage.setItem('favoritos', JSON.stringify(favoritos));

// Recuperar
const favoritosGuardados = localStorage.getItem('favoritos');
const favoritos = JSON.parse(favoritosGuardados);
```

#### Implementación en el proyecto:

```javascript
function guardarFavoritosEnLocalStorage() {
    try {
        localStorage.setItem('simpsons-favoritos', JSON.stringify(favoritos));
    } catch (error) {
        console.error('Error al guardar:', error);
    }
}

function cargarFavoritosDesdeLocalStorage() {
    try {
        const guardados = localStorage.getItem('simpsons-favoritos');
        return guardados ? JSON.parse(guardados) : [];
    } catch (error) {
        console.error('Error al cargar:', error);
        return [];
    }
}
```

**Límites de localStorage:**
- ⚠️ Solo almacena strings (usar JSON.stringify/parse)
- ⚠️ Límite de ~5-10MB por dominio
- ⚠️ Síncrono (puede bloquear el hilo principal)
- ⚠️ No es seguro para datos sensibles

---

### 6. Manipulación del DOM

#### Crear elementos dinámicamente:

```javascript
function crearTarjetaPersonaje(personaje) {
    // 1. Crear el elemento contenedor
    const card = document.createElement('div');
    card.className = 'personaje-card';
    
    // 2. Agregar contenido HTML
    card.innerHTML = `
        <img src="${personaje.image}" alt="${personaje.name}">
        <h3>${personaje.name}</h3>
        <p>${personaje.occupation[0]}</p>
    `;
    
    // 3. Retornar el elemento
    return card;
}

// 4. Agregar al DOM
const galeria = document.getElementById('galeria');
galeria.appendChild(card);
```

#### Limpiar contenido:

```javascript
// Opción 1: innerHTML
galeria.innerHTML = '';

// Opción 2: removeChild (más eficiente)
while (galeria.firstChild) {
    galeria.removeChild(galeria.firstChild);
}
```

#### ⚠️ addEventListener vs onclick inline

**Problema con onclick inline:**

```javascript
// ❌ PROBLEMÁTICO - onclick inline puede causar problemas de scope
card.innerHTML = `
    <button onclick="toggleFavorito(${personaje._id})">
        Agregar a Favoritos
    </button>
`;
// Problemas:
// 1. El ID puede no capturarse correctamente en el scope global
// 2. Difícil de debuggear
// 3. Mezcla HTML con JavaScript
// 4. Puede seleccionar el personaje incorrecto
```

**Solución con addEventListener:**

```javascript
// ✅ CORRECTO - addEventListener con closure
card.innerHTML = `
    <button class="btn-favorito">
        Agregar a Favoritos
    </button>
`;

// Agregar el event listener después de crear el HTML
const btnFavorito = card.querySelector('.btn-favorito');
btnFavorito.addEventListener('click', () => toggleFavorito(personaje._id));

// Ventajas:
// 1. El ID se captura correctamente en el closure
// 2. Separación de HTML y JavaScript
// 3. Más fácil de debuggear
// 4. Mejor práctica moderna
```

**¿Por qué funciona mejor?**

Cuando usamos una arrow function `() => toggleFavorito(personaje._id)`, creamos un **closure** que captura el valor de `personaje._id` en ese momento específico. Cada tarjeta tiene su propio closure con el ID correcto.

---

## 🎨 Patrones de Diseño Aplicados

### 1. Separación de Responsabilidades

Cada función tiene una única responsabilidad:

```javascript
// ❌ MAL - Función que hace demasiado
async function cargarYMostrar() {
    const response = await fetch(url);
    const data = await response.json();
    document.getElementById('div').innerHTML = data.name;
    localStorage.setItem('data', JSON.stringify(data));
}

// ✅ BIEN - Funciones separadas
async function obtenerPersonaje(id) { /* solo obtiene */ }
function renderizarPersonaje(personaje) { /* solo renderiza */ }
function guardarEnStorage(data) { /* solo guarda */ }
```

### 2. Estado de la Aplicación

Mantener el estado en variables globales:

```javascript
let personajesActuales = [];  // Estado actual de la galería
let favoritos = [];           // Estado de favoritos
```

### 3. Event Listeners

Separar la lógica de eventos:

```javascript
// Definir funciones
function cargarNuevosPersonajes() { /* ... */ }
function filtrarPersonajes() { /* ... */ }

// Asignar eventos
btnCargar.addEventListener('click', cargarNuevosPersonajes);
filtroInput.addEventListener('input', filtrarPersonajes);
```

---

## 🐛 Debugging Tips

### 1. Console.log estratégico:

```javascript
async function cargarPersonajes(ids) {
    console.log('IDs a cargar:', ids);
    
    const promesas = ids.map(id => obtenerPersonaje(id));
    console.log('Promesas creadas:', promesas.length);
    
    const resultados = await Promise.all(promesas);
    console.log('Resultados obtenidos:', resultados);
    
    return resultados;
}
```

### 2. Verificar respuestas de la API:

```javascript
const response = await fetch(url);
console.log('Status:', response.status);
console.log('OK:', response.ok);

const data = await response.json();
console.log('Data:', data);
```

### 3. Inspeccionar localStorage:

```javascript
// En la consola del navegador
localStorage.getItem('simpsons-favoritos');

// O ver todo
console.log(localStorage);
```

---

## 📝 Ejercicios Adicionales para Practicar

### Nivel Básico:
1. Cambiar el número de personajes que se cargan (de 6 a 9)
2. Agregar un botón para limpiar la galería
3. Mostrar un contador de personajes cargados

### Nivel Intermedio:
4. Agregar más información del personaje (género, estado)
5. Implementar ordenamiento (alfabético, por ID)
6. Agregar animaciones CSS más complejas

### Nivel Avanzado:
7. Implementar paginación real (anterior/siguiente)
8. Agregar scroll infinito
9. Crear un sistema de categorías/tags
10. Implementar búsqueda por múltiples criterios

---

## 🚀 Mejoras Sugeridas

### Performance:
- Implementar debounce en el filtro de búsqueda
- Lazy loading de imágenes (ya implementado)
- Virtual scrolling para grandes cantidades de datos

### UX:
- Agregar skeleton loaders
- Transiciones entre estados
- Feedback visual en todas las acciones

### Funcionalidad:
- Compartir favoritos (exportar/importar JSON)
- Modo oscuro/claro
- Estadísticas de uso

---

## 📖 Recursos Adicionales

### Documentación:
- [MDN - Fetch API](https://developer.mozilla.org/es/docs/Web/API/Fetch_API)
- [MDN - Promise.all()](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN - async/await](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN - localStorage](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage)

### APIs para practicar:
- [JSONPlaceholder](https://jsonplaceholder.typicode.com/)
- [PokéAPI](https://pokeapi.co/)
- [Rick and Morty API](https://rickandmortyapi.com/)
- [Star Wars API](https://swapi.dev/)

---

## ✅ Checklist de Evaluación

### Funcionalidad:
- [ ] Carga 6 personajes aleatorios
- [ ] Usa Promise.all() correctamente
- [ ] Muestra nombre, imagen y ocupación
- [ ] Botón "Cargar Nuevos" funciona
- [ ] Loader se muestra durante la carga
- [ ] Maneja errores apropiadamente

### Código:
- [ ] Usa async/await
- [ ] Código comentado
- [ ] Nombres de variables descriptivos
- [ ] Funciones modulares
- [ ] Manejo de errores con try-catch

### Bonus:
- [ ] Filtro de búsqueda implementado
- [ ] Sistema de favoritos funcional
- [ ] localStorage implementado
- [ ] Diseño responsive
- [ ] UI/UX cuidado

---

**¡Éxito con el proyecto! 🎉**
