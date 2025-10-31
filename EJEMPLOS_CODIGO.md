# 💻 Ejemplos de Código Comentados

Este documento contiene ejemplos detallados de los conceptos más importantes del proyecto.

---

## 1️⃣ Promise.all() - Peticiones Paralelas

### Ejemplo Básico

```javascript
// Función que simula una petición que tarda 1 segundo
function obtenerDato(id) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id, nombre: `Dato ${id}` });
        }, 1000);
    });
}

// ❌ FORMA SECUENCIAL (lenta - 3 segundos total)
async function cargarSecuencial() {
    const dato1 = await obtenerDato(1); // Espera 1 seg
    const dato2 = await obtenerDato(2); // Espera 1 seg
    const dato3 = await obtenerDato(3); // Espera 1 seg
    
    console.log([dato1, dato2, dato3]);
    // Total: 3 segundos
}

// ✅ FORMA PARALELA (rápida - 1 segundo total)
async function cargarParalelo() {
    // Crear todas las promesas al mismo tiempo
    const promesas = [
        obtenerDato(1),
        obtenerDato(2),
        obtenerDato(3)
    ];
    
    // Esperar a que TODAS terminen
    const resultados = await Promise.all(promesas);
    
    console.log(resultados);
    // Total: 1 segundo (todas se ejecutan al mismo tiempo)
}
```

### Implementación en el Proyecto

```javascript
/**
 * Carga múltiples personajes usando Promise.all
 * @param {Array<number>} ids - Array de IDs de personajes a cargar
 * @returns {Promise<Array>} Array de personajes cargados
 */
async function cargarPersonajes(ids) {
    // Mostrar el loader antes de empezar
    mostrarLoader();
    ocultarError();
    
    try {
        // PASO 1: Crear un array de promesas
        // map() transforma cada ID en una promesa de fetch
        const promesas = ids.map(id => obtenerPersonaje(id));
        
        // PASO 2: Ejecutar todas las promesas en paralelo
        // Promise.all() espera a que TODAS terminen
        const resultados = await Promise.all(promesas);
        
        // PASO 3: Filtrar resultados válidos
        // Algunos personajes pueden no existir (null)
        const personajesValidos = resultados.filter(personaje => personaje !== null);
        
        // PASO 4: Verificar que obtuvimos al menos un personaje
        if (personajesValidos.length === 0) {
            throw new Error('No se pudieron cargar personajes. Intenta nuevamente.');
        }
        
        return personajesValidos;
        
    } catch (error) {
        // Si algo falla, mostrar error al usuario
        mostrarError('Error al cargar los personajes: ' + error.message);
        throw error;
        
    } finally {
        // SIEMPRE ocultar el loader, haya error o no
        ocultarLoader();
    }
}
```

---

## 2️⃣ Async/Await con Manejo de Errores

### Ejemplo Básico

```javascript
// ❌ SIN manejo de errores (peligroso)
async function obtenerUsuario(id) {
    const response = await fetch(`/api/users/${id}`);
    const data = await response.json();
    return data;
    // Si hay un error, la app se rompe
}

// ✅ CON manejo de errores (seguro)
async function obtenerUsuarioSeguro(id) {
    try {
        // Intentar hacer la petición
        const response = await fetch(`/api/users/${id}`);
        
        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // Parsear el JSON
        const data = await response.json();
        return data;
        
    } catch (error) {
        // Capturar y manejar cualquier error
        console.error('Error al obtener usuario:', error);
        return null; // Retornar un valor por defecto
    }
}
```

### Implementación en el Proyecto

```javascript
/**
 * Obtiene un personaje por ID desde la API
 * @param {number} id - ID del personaje (1-1182)
 * @returns {Promise<Object|null>} Datos del personaje o null si no existe
 */
async function obtenerPersonaje(id) {
    try {
        // PASO 1: Hacer la petición HTTP
        const response = await fetch(`${API_URL}${id}`);
        
        // PASO 2: Verificar el código de respuesta HTTP
        if (!response.ok) {
            // Caso especial: personaje no encontrado
            if (response.status === 404) {
                console.warn(`Personaje con ID ${id} no encontrado`);
                return null; // Retornar null en lugar de lanzar error
            }
            
            // Otros errores HTTP (500, 503, etc.)
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        // PASO 3: Parsear la respuesta como JSON
        const data = await response.json();
        
        // PASO 4: Retornar los datos
        return data;
        
    } catch (error) {
        // PASO 5: Capturar errores (red, parsing, etc.)
        console.error(`Error al obtener personaje ${id}:`, error);
        return null; // Retornar null para no romper Promise.all()
    }
}
```

---

## 3️⃣ Manipulación del DOM

### Ejemplo Básico

```javascript
// Crear un elemento
const div = document.createElement('div');
div.className = 'mi-clase';
div.id = 'mi-id';

// Agregar contenido
div.textContent = 'Texto simple';
// O con HTML
div.innerHTML = '<h2>Título</h2><p>Párrafo</p>';

// Agregar al DOM
document.body.appendChild(div);

// Eliminar del DOM
div.remove();
```

### Implementación en el Proyecto

```javascript
/**
 * Crea una tarjeta HTML para un personaje
 * @param {Object} personaje - Objeto con datos del personaje
 * @returns {HTMLElement} Elemento div con la tarjeta
 */
function crearTarjetaPersonaje(personaje) {
    // PASO 1: Crear el elemento contenedor
    const card = document.createElement('div');
    card.className = 'personaje-card';
    
    // PASO 2: Obtener la primera ocupación o un mensaje por defecto
    // Usar operador ternario para validación
    const ocupacion = personaje.occupation && personaje.occupation.length > 0 
        ? personaje.occupation[0] 
        : 'Ocupación desconocida';
    
    // PASO 3: Verificar si el personaje está en favoritos
    // some() retorna true si encuentra al menos un elemento que cumple la condición
    const esFavorito = favoritos.some(fav => fav._id === personaje._id);
    
    // PASO 4: Construir URL de imagen desde el CDN
    // Esto optimiza la carga usando el CDN de The Simpsons API
    // La API devuelve portrait_path con la ruta relativa (ej: "character/1.webp")
    const imagenUrl = construirUrlImagen(personaje.portrait_path);
    
    // PASO 5: Construir el HTML interno
    // Usar template literals para insertar variables
    card.innerHTML = `
        <img src="${imagenUrl}" 
             alt="${personaje.name}" 
             loading="lazy">
        <div class="personaje-info">
            <h3>${personaje.name}</h3>
            <p><strong>Ocupación:</strong> ${ocupacion}</p>
            <div class="personaje-actions">
                <button class="btn-favorito ${esFavorito ? 'activo' : ''}">
                    ${esFavorito ? '❤️ Quitar de Favoritos' : '⭐ Agregar a Favoritos'}
                </button>
            </div>
        </div>
    `;
    
    // PASO 6: Agregar event listener al botón (mejor práctica que onclick inline)
    // Esto asegura que el ID correcto se capture en el closure
    const btnFavorito = card.querySelector('.btn-favorito');
    btnFavorito.addEventListener('click', () => toggleFavorito(personaje._id));
    
    // PASO 7: Retornar el elemento creado
    return card;
}

/**
 * Renderiza los personajes en la galería
 * @param {Array<Object>} personajes - Array de personajes a mostrar
 */
function renderizarPersonajes(personajes) {
    // PASO 1: Limpiar la galería actual
    galeria.innerHTML = '';
    
    // PASO 2: Verificar si hay personajes para mostrar
    if (personajes.length === 0) {
        galeria.innerHTML = '<p style="color: white; text-align: center; grid-column: 1/-1;">No se encontraron personajes.</p>';
        return;
    }
    
    // PASO 3: Crear y agregar cada tarjeta
    personajes.forEach(personaje => {
        const card = crearTarjetaPersonaje(personaje);
        galeria.appendChild(card);
    });
}
```

---

## 4️⃣ Optimización de Imágenes con CDN

### ¿Qué es un CDN?

Un **CDN (Content Delivery Network)** es una red de servidores distribuidos geográficamente que almacena copias de contenido estático (imágenes, videos, CSS, JS) para entregarlo más rápido a los usuarios.

### Ventajas de usar CDN

- ⚡ **Carga más rápida**: Los archivos se sirven desde el servidor más cercano al usuario
- 🌍 **Disponibilidad global**: Múltiples servidores en diferentes ubicaciones
- 📉 **Menor carga en el servidor**: El CDN maneja las peticiones de imágenes
- 💾 **Caché optimizado**: Las imágenes se cachean en el navegador

### Implementación en el Proyecto

```javascript
/**
 * Construye la URL de la imagen desde el CDN
 * @param {string} portraitPath - Ruta del portrait desde la API (ej: "/character/1.webp" o "character/1.webp")
 * @returns {string} URL completa del CDN
 */
function construirUrlImagen(portraitPath) {
    // PASO 1: Verificar si la URL ya es completa
    if (portraitPath && portraitPath.startsWith('http')) {
        return portraitPath; // Ya tiene el dominio completo
    }
    
    // PASO 2: Remover la barra inicial si existe para evitar doble barra
    // La API puede devolver "/character/1.webp" o "character/1.webp"
    const path = portraitPath && portraitPath.startsWith('/') 
        ? portraitPath.substring(1)  // Remover el primer carácter "/"
        : portraitPath;
    
    // PASO 3: Construir URL desde el CDN
    // CDN_URL = 'https://cdn.thesimpsonsapi.com/500/'
    // path = 'character/1.webp' (sin barra inicial)
    // Resultado: 'https://cdn.thesimpsonsapi.com/500/character/1.webp'
    return `${CDN_URL}${path}`;
}

// Ejemplo de uso con diferentes formatos:

// Caso 1: portrait_path sin barra inicial
const personaje1 = {
    portrait_path: "character/1.webp"
};
console.log(construirUrlImagen(personaje1.portrait_path));
// Output: "https://cdn.thesimpsonsapi.com/500/character/1.webp" ✅

// Caso 2: portrait_path con barra inicial
const personaje2 = {
    portrait_path: "/character/1.webp"
};
console.log(construirUrlImagen(personaje2.portrait_path));
// Output: "https://cdn.thesimpsonsapi.com/500/character/1.webp" ✅
// La función remueve la barra extra automáticamente
```

### Formato de Imagen WebP

El CDN usa el formato **WebP**, que ofrece:
- 🗜️ **Mejor compresión** que JPEG y PNG (25-35% más pequeño)
- 🎨 **Calidad similar** a formatos tradicionales
- 🚀 **Carga más rápida** por menor tamaño de archivo
- ✅ **Soporte moderno** en todos los navegadores actuales

---

## 5️⃣ LocalStorage - Persistencia de Datos

### Ejemplo Básico

```javascript
// Guardar un string
localStorage.setItem('nombre', 'Homer Simpson');

// Obtener un string
const nombre = localStorage.getItem('nombre');
console.log(nombre); // "Homer Simpson"

// Guardar un objeto (requiere JSON)
const usuario = { id: 1, nombre: 'Homer', edad: 39 };
localStorage.setItem('usuario', JSON.stringify(usuario));

// Obtener un objeto
const usuarioGuardado = localStorage.getItem('usuario');
const usuario = JSON.parse(usuarioGuardado);
console.log(usuario.nombre); // "Homer"

// Eliminar un item
localStorage.removeItem('nombre');

// Limpiar todo
localStorage.clear();
```

### Implementación en el Proyecto

```javascript
/**
 * Guarda favoritos en localStorage
 * Convierte el array a JSON antes de guardar
 */
function guardarFavoritosEnLocalStorage() {
    try {
        // PASO 1: Convertir el array a string JSON
        const favoritosJSON = JSON.stringify(favoritos);
        
        // PASO 2: Guardar en localStorage con una clave única
        localStorage.setItem('simpsons-favoritos', favoritosJSON);
        
    } catch (error) {
        // PASO 3: Manejar errores (cuota excedida, etc.)
        console.error('Error al guardar favoritos:', error);
    }
}

/**
 * Carga favoritos desde localStorage
 * @returns {Array} Array de favoritos o array vacío si no hay datos
 */
function cargarFavoritosDesdeLocalStorage() {
    try {
        // PASO 1: Intentar obtener los datos guardados
        const favoritosGuardados = localStorage.getItem('simpsons-favoritos');
        
        // PASO 2: Verificar si existen datos
        if (!favoritosGuardados) {
            return []; // Retornar array vacío si no hay datos
        }
        
        // PASO 3: Parsear el JSON a array
        const favoritos = JSON.parse(favoritosGuardados);
        
        // PASO 4: Retornar los favoritos
        return favoritos;
        
    } catch (error) {
        // PASO 5: Manejar errores (JSON inválido, etc.)
        console.error('Error al cargar favoritos:', error);
        return []; // Retornar array vacío en caso de error
    }
}
```

---

## 6️⃣ Event Listeners y Filtrado

### Ejemplo Básico

```javascript
// Agregar event listener
const boton = document.getElementById('mi-boton');
boton.addEventListener('click', function() {
    console.log('¡Botón clickeado!');
});

// Con arrow function
boton.addEventListener('click', () => {
    console.log('¡Botón clickeado!');
});

// Llamando a una función existente
function manejarClick() {
    console.log('¡Botón clickeado!');
}
boton.addEventListener('click', manejarClick);
```

### Implementación en el Proyecto

```javascript
// PASO 1: Definir las funciones manejadoras
/**
 * Filtra personajes por nombre en tiempo real
 * Se ejecuta cada vez que el usuario escribe en el input
 */
function filtrarPersonajes() {
    // PASO 1: Obtener el término de búsqueda
    const termino = filtroInput.value.toLowerCase().trim();
    
    // PASO 2: Si el input está vacío, mostrar todos
    if (termino === '') {
        renderizarPersonajes(personajesActuales);
        return;
    }
    
    // PASO 3: Filtrar personajes que contengan el término
    // filter() crea un nuevo array con elementos que cumplen la condición
    const personajesFiltrados = personajesActuales.filter(personaje => 
        personaje.name.toLowerCase().includes(termino)
    );
    
    // PASO 4: Renderizar los resultados filtrados
    renderizarPersonajes(personajesFiltrados);
}

// PASO 2: Asignar los event listeners
btnCargar.addEventListener('click', cargarNuevosPersonajes);
filtroInput.addEventListener('input', filtrarPersonajes); // 'input' se dispara al escribir
btnLimpiarFavoritos.addEventListener('click', limpiarTodosFavoritos);
```

---

## 7️⃣ Generación de IDs Aleatorios Únicos

### Ejemplo Básico

```javascript
// Generar un número aleatorio entre min y max (inclusive)
function numeroAleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

console.log(numeroAleatorio(1, 10)); // Ej: 7
console.log(numeroAleatorio(1, 10)); // Ej: 3
```

### Implementación en el Proyecto

```javascript
/**
 * Genera un array de IDs aleatorios únicos
 * Usa Set para garantizar que no haya duplicados
 * @param {number} cantidad - Cantidad de IDs a generar
 * @returns {Array<number>} Array de IDs únicos
 */
function generarIdsAleatorios(cantidad) {
    // PASO 1: Crear un Set (estructura que no permite duplicados)
    const ids = new Set();
    
    // PASO 2: Generar IDs hasta tener la cantidad deseada
    while (ids.size < cantidad) {
        // Generar un número aleatorio entre MIN_ID y MAX_ID
        const randomId = Math.floor(Math.random() * (MAX_ID - MIN_ID + 1)) + MIN_ID;
        
        // add() solo agrega si no existe (Set automáticamente evita duplicados)
        ids.add(randomId);
    }
    
    // PASO 3: Convertir el Set a Array y retornar
    return Array.from(ids);
}

// Ejemplo de uso:
const ids = generarIdsAleatorios(6);
console.log(ids); // [45, 123, 789, 12, 456, 890]
```

---

## 8️⃣ Toggle de Favoritos

### Implementación Completa

```javascript
/**
 * Agrega o quita un personaje de favoritos
 * @param {number} personajeId - ID del personaje a togglear
 */
function toggleFavorito(personajeId) {
    // PASO 1: Buscar el personaje en los personajes actuales
    // find() retorna el primer elemento que cumple la condición
    const personaje = personajesActuales.find(p => p._id === personajeId);
    
    // PASO 2: Verificar que el personaje existe
    if (!personaje) {
        console.warn('Personaje no encontrado');
        return;
    }
    
    // PASO 3: Buscar si el personaje ya está en favoritos
    // findIndex() retorna el índice o -1 si no lo encuentra
    const index = favoritos.findIndex(fav => fav._id === personajeId);
    
    // PASO 4: Agregar o quitar según corresponda
    if (index === -1) {
        // No está en favoritos -> AGREGAR
        favoritos.push(personaje);
        console.log(`✅ ${personaje.name} agregado a favoritos`);
    } else {
        // Ya está en favoritos -> QUITAR
        favoritos.splice(index, 1);
        console.log(`❌ ${personaje.name} quitado de favoritos`);
    }
    
    // PASO 5: Guardar cambios en localStorage
    guardarFavoritosEnLocalStorage();
    
    // PASO 6: Re-renderizar ambas galerías
    renderizarPersonajes(personajesActuales);
    renderizarFavoritos();
}
```

---

## 9️⃣ Mostrar/Ocultar Elementos

### Ejemplo Básico

```javascript
// Usando clases CSS
const elemento = document.getElementById('mi-elemento');

// Ocultar
elemento.classList.add('oculto');

// Mostrar
elemento.classList.remove('oculto');

// Toggle (alternar)
elemento.classList.toggle('oculto');

// Verificar si tiene la clase
if (elemento.classList.contains('oculto')) {
    console.log('Está oculto');
}
```

### Implementación en el Proyecto

```javascript
/**
 * Muestra el loader
 */
function mostrarLoader() {
    loader.classList.remove('oculto');
}

/**
 * Oculta el loader
 */
function ocultarLoader() {
    loader.classList.add('oculto');
}

/**
 * Muestra un mensaje de error
 * @param {string} mensaje - Mensaje a mostrar
 */
function mostrarError(mensaje) {
    // PASO 1: Establecer el texto del error
    errorDiv.textContent = mensaje;
    
    // PASO 2: Mostrar el div de error
    errorDiv.classList.remove('oculto');
    
    // PASO 3: Ocultar automáticamente después de 5 segundos
    setTimeout(() => {
        ocultarError();
    }, 5000);
}

/**
 * Oculta el mensaje de error
 */
function ocultarError() {
    errorDiv.classList.add('oculto');
}
```

---

## 🔟 Inicialización de la Aplicación

### Implementación Completa

```javascript
// Variables globales para el estado de la aplicación
let personajesActuales = [];  // Personajes mostrados en la galería
let favoritos = cargarFavoritosDesdeLocalStorage();  // Favoritos cargados al inicio

/**
 * Inicializa la aplicación
 * Se ejecuta automáticamente al cargar la página
 */
async function inicializarApp() {
    // PASO 1: Cargar personajes iniciales
    await cargarNuevosPersonajes();
    
    // PASO 2: Renderizar favoritos guardados
    renderizarFavoritos();
}

// PASO 3: Asignar event listeners
btnCargar.addEventListener('click', cargarNuevosPersonajes);
filtroInput.addEventListener('input', filtrarPersonajes);
btnLimpiarFavoritos.addEventListener('click', limpiarTodosFavoritos);

// PASO 4: Inicializar la aplicación
inicializarApp();
```

---

## 🎯 Flujo Completo de Carga de Personajes

```javascript
// 1. Usuario hace click en "Cargar Nuevos Personajes"
btnCargar.addEventListener('click', cargarNuevosPersonajes);

// 2. Se ejecuta cargarNuevosPersonajes()
async function cargarNuevosPersonajes() {
    btnCargar.disabled = true;  // Deshabilitar botón
    
    const ids = generarIdsAleatorios(6);  // [12, 45, 78, 123, 456, 789]
    const personajes = await cargarPersonajes(ids);  // Llamar a la API
    
    personajesActuales = personajes;  // Guardar en estado
    renderizarPersonajes(personajes);  // Mostrar en pantalla
    
    btnCargar.disabled = false;  // Habilitar botón
}

// 3. cargarPersonajes() hace las peticiones
async function cargarPersonajes(ids) {
    mostrarLoader();  // Mostrar spinner
    
    const promesas = ids.map(id => obtenerPersonaje(id));  // Crear promesas
    const resultados = await Promise.all(promesas);  // Ejecutar en paralelo
    const personajesValidos = resultados.filter(p => p !== null);  // Filtrar
    
    ocultarLoader();  // Ocultar spinner
    return personajesValidos;
}

// 4. obtenerPersonaje() hace el fetch
async function obtenerPersonaje(id) {
    const response = await fetch(`${API_URL}${id}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data;
}

// 5. renderizarPersonajes() muestra en el DOM
function renderizarPersonajes(personajes) {
    galeria.innerHTML = '';  // Limpiar
    personajes.forEach(personaje => {
        const card = crearTarjetaPersonaje(personaje);  // Crear tarjeta
        galeria.appendChild(card);  // Agregar al DOM
    });
}
```

---

## 📝 Resumen de Métodos de Array Útiles

```javascript
const numeros = [1, 2, 3, 4, 5];

// map() - Transforma cada elemento
const dobles = numeros.map(n => n * 2);
// [2, 4, 6, 8, 10]

// filter() - Filtra elementos que cumplen una condición
const pares = numeros.filter(n => n % 2 === 0);
// [2, 4]

// find() - Encuentra el primer elemento que cumple
const mayor3 = numeros.find(n => n > 3);
// 4

// findIndex() - Encuentra el índice del primer elemento
const indice = numeros.findIndex(n => n > 3);
// 3

// some() - Verifica si al menos uno cumple
const hayPares = numeros.some(n => n % 2 === 0);
// true

// every() - Verifica si todos cumplen
const todosPares = numeros.every(n => n % 2 === 0);
// false

// forEach() - Ejecuta una función para cada elemento
numeros.forEach(n => console.log(n));
// 1, 2, 3, 4, 5
```

---

¡Estos ejemplos cubren todos los conceptos clave del proyecto! 🚀
