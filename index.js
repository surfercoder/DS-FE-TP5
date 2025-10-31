// Constantes
const API_URL = 'https://thesimpsonsapi.com/api/characters/';
const CDN_URL = 'https://cdn.thesimpsonsapi.com/500/';
const MIN_ID = 1;
const MAX_ID = 1182;
const PERSONAJES_POR_CARGA = 6;

// Referencias al DOM
const galeria = document.getElementById('galeria');
const loader = document.getElementById('loader');
const errorDiv = document.getElementById('error');
const btnCargar = document.getElementById('cargar');
const filtroInput = document.getElementById('filtro');
const favoritosDiv = document.getElementById('favoritos');
const btnLimpiarFavoritos = document.getElementById('limpiar-favoritos');

// Estado de la aplicación
let personajesActuales = [];
let favoritos = cargarFavoritosDesdeLocalStorage();

// Event Listeners
btnCargar.addEventListener('click', cargarNuevosPersonajes);
filtroInput.addEventListener('input', filtrarPersonajes);
btnLimpiarFavoritos.addEventListener('click', limpiarTodosFavoritos);

// Inicializar la aplicación
inicializarApp();

/**
 * Inicializa la aplicación cargando personajes y favoritos
 */
async function inicializarApp() {
    await cargarNuevosPersonajes();
    renderizarFavoritos();
}

/**
 * Construye la URL de la imagen desde el CDN
 * @param {string} portraitPath - Ruta del portrait desde la API (ej: "/character/1.webp" o "character/1.webp")
 * @returns {string} URL completa del CDN
 */
function construirUrlImagen(portraitPath) {
    // Si la URL ya es completa, retornarla tal cual
    if (portraitPath && portraitPath.startsWith('http')) {
        return portraitPath;
    }
    
    // Remover la barra inicial si existe para evitar doble barra
    const path = portraitPath && portraitPath.startsWith('/') 
        ? portraitPath.substring(1) 
        : portraitPath;
    
    // Construir URL desde el CDN usando portrait_path
    return `${CDN_URL}${path}`;
}

/**
 * Genera un array de IDs aleatorios únicos
 */
function generarIdsAleatorios(cantidad) {
    const ids = new Set();
    while (ids.size < cantidad) {
        const randomId = Math.floor(Math.random() * (MAX_ID - MIN_ID + 1)) + MIN_ID;
        ids.add(randomId);
    }
    return Array.from(ids);
}

/**
 * Obtiene un personaje por ID desde la API
 */
async function obtenerPersonaje(id) {
    try {
        const response = await fetch(`${API_URL}${id}`);
        
        // Manejar errores HTTP
        if (!response.ok) {
            if (response.status === 404) {
                console.warn(`Personaje con ID ${id} no encontrado`);
                return null;
            }
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Datos del personaje recibidos:', data);
        
        // La API usa 'id' como identificador principal
        
        return data;
    } catch (error) {
        console.error(`Error al obtener personaje ${id}:`, error);
        return null;
    }
}

/**
 * Carga múltiples personajes usando Promise.all
 */
async function cargarPersonajes(ids) {
    mostrarLoader();
    ocultarError();
    
    try {
        // Crear array de promesas para todas las peticiones
        const promesas = ids.map(id => obtenerPersonaje(id));
        
        // Ejecutar todas las peticiones en paralelo
        const resultados = await Promise.all(promesas);
        
        // Filtrar resultados nulos (personajes no encontrados)
        const personajesValidos = resultados.filter(personaje => personaje !== null);
        
        if (personajesValidos.length === 0) {
            throw new Error('No se pudieron cargar personajes. Intenta nuevamente.');
        }
        
        return personajesValidos;
    } catch (error) {
        mostrarError('Error al cargar los personajes: ' + error.message);
        throw error;
    } finally {
        ocultarLoader();
    }
}

/**
 * Carga nuevos personajes aleatorios
 */
async function cargarNuevosPersonajes() {
    try {
        btnCargar.disabled = true;
        
        const ids = generarIdsAleatorios(PERSONAJES_POR_CARGA);
        const personajes = await cargarPersonajes(ids);
        
        personajesActuales = personajes;
        renderizarPersonajes(personajes);
        
    } catch (error) {
        console.error('Error al cargar nuevos personajes:', error);
    } finally {
        btnCargar.disabled = false;
    }
}

/**
 * Renderiza los personajes en la galería
 */
function renderizarPersonajes(personajes) {
    galeria.innerHTML = '';
    
    if (personajes.length === 0) {
        const p = document.createElement('p');
        p.style.color = 'white';
        p.style.textAlign = 'center';
        p.style.gridColumn = '1/-1';
        p.textContent = 'No se encontraron personajes.';
        galeria.appendChild(p);
        return;
    }
    
    personajes.forEach(personaje => {
        const card = crearTarjetaPersonaje(personaje);
        galeria.appendChild(card);
    });
}

/**
 * Crea una tarjeta HTML para un personaje usando construcción segura del DOM
 * Evita XSS al no usar innerHTML con datos externos
 */
function crearTarjetaPersonaje(personaje) {
    const card = document.createElement('div');
    card.className = 'personaje-card';
    
    // Obtener la primera ocupación o un mensaje por defecto
    const ocupacion = personaje.occupation && personaje.occupation.length > 0 
        ? personaje.occupation[0] 
        : 'Ocupación desconocida';
    
    // Verificar si el personaje está en favoritos
    const esFavorito = favoritos.some(fav => fav.id === personaje.id);
    
    // Construir URL de imagen desde el CDN usando portrait_path
    const imagenUrl = construirUrlImagen(personaje.portrait_path);
    
    // Crear imagen de forma segura
    const img = document.createElement('img');
    img.src = imagenUrl;
    img.alt = personaje.name || 'Personaje';
    img.loading = 'lazy';
    
    // Crear contenedor de información
    const infoDiv = document.createElement('div');
    infoDiv.className = 'personaje-info';
    
    // Crear título con textContent (seguro contra XSS)
    const h3 = document.createElement('h3');
    h3.textContent = personaje.name || 'Nombre desconocido';
    
    // Crear párrafo de ocupación
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Ocupación: ';
    p.appendChild(strong);
    p.appendChild(document.createTextNode(ocupacion));
    
    // Crear contenedor de acciones
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'personaje-actions';
    
    // Crear botón de favorito
    const btnFavorito = document.createElement('button');
    btnFavorito.className = 'btn-favorito';
    if (esFavorito) {
        btnFavorito.classList.add('activo');
    }
    btnFavorito.textContent = esFavorito ? '❤️ Quitar de Favoritos' : '⭐ Agregar a Favoritos';
    
    // Agregar event listener al botón
    btnFavorito.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Click en favorito:', personaje.name, personaje.id);
        toggleFavorito(personaje);
    });
    
    // Ensamblar la estructura del DOM
    actionsDiv.appendChild(btnFavorito);
    infoDiv.appendChild(h3);
    infoDiv.appendChild(p);
    infoDiv.appendChild(actionsDiv);
    card.appendChild(img);
    card.appendChild(infoDiv);
    
    return card;
}

/**
 * Filtra personajes por nombre
 */
function filtrarPersonajes() {
    const termino = filtroInput.value.toLowerCase().trim();
    
    if (termino === '') {
        renderizarPersonajes(personajesActuales);
        return;
    }
    
    const personajesFiltrados = personajesActuales.filter(personaje => 
        personaje.name.toLowerCase().includes(termino)
    );
    
    renderizarPersonajes(personajesFiltrados);
}

/**
 * Toggle favorito (agregar o quitar)
 * @param {Object} personaje - Objeto completo del personaje
 */
function toggleFavorito(personaje) {
    if (!personaje || !personaje.id) return;
    
    // Buscar si el personaje ya está en favoritos
    const index = favoritos.findIndex(fav => fav.id === personaje.id);
    
    if (index === -1) {
        // Agregar a favoritos
        favoritos.push(personaje);
        console.log(`✅ ${personaje.name} agregado a favoritos`);
    } else {
        // Quitar de favoritos
        favoritos.splice(index, 1);
        console.log(`❌ ${personaje.name} quitado de favoritos`);
    }
    
    // Guardar y re-renderizar
    guardarFavoritosEnLocalStorage();
    renderizarPersonajes(personajesActuales);
    renderizarFavoritos();
}

/**
 * Renderiza la sección de favoritos
 */
function renderizarFavoritos() {
    favoritosDiv.innerHTML = '';
    
    if (favoritos.length === 0) {
        const p = document.createElement('p');
        p.style.color = 'white';
        p.style.textAlign = 'center';
        p.style.gridColumn = '1/-1';
        p.textContent = 'No tienes personajes favoritos aún.';
        favoritosDiv.appendChild(p);
        btnLimpiarFavoritos.classList.add('oculto');
        return;
    }
    
    btnLimpiarFavoritos.classList.remove('oculto');
    
    favoritos.forEach(personaje => {
        const card = crearTarjetaFavorito(personaje);
        favoritosDiv.appendChild(card);
    });
}

/**
 * Crea una tarjeta de favorito usando construcción segura del DOM
 * Evita XSS al no usar innerHTML con datos externos
 */
function crearTarjetaFavorito(personaje) {
    const card = document.createElement('div');
    card.className = 'personaje-card';
    
    const ocupacion = personaje.occupation && personaje.occupation.length > 0 
        ? personaje.occupation[0] 
        : 'Ocupación desconocida';
    
    // Construir URL de imagen desde el CDN usando portrait_path
    const imagenUrl = construirUrlImagen(personaje.portrait_path);
    
    // Crear imagen de forma segura
    const img = document.createElement('img');
    img.src = imagenUrl;
    img.alt = personaje.name || 'Personaje';
    img.loading = 'lazy';
    
    // Crear contenedor de información
    const infoDiv = document.createElement('div');
    infoDiv.className = 'personaje-info';
    
    // Crear título con textContent (seguro contra XSS)
    const h3 = document.createElement('h3');
    h3.textContent = personaje.name || 'Nombre desconocido';
    
    // Crear párrafo de ocupación
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Ocupación: ';
    p.appendChild(strong);
    p.appendChild(document.createTextNode(ocupacion));
    
    // Crear contenedor de acciones
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'personaje-actions';
    
    // Crear botón de favorito
    const btnFavorito = document.createElement('button');
    btnFavorito.className = 'btn-favorito activo';
    btnFavorito.textContent = '❤️ Quitar de Favoritos';
    
    // Agregar event listener al botón
    btnFavorito.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Click en quitar favorito:', personaje.name, personaje.id);
        toggleFavorito(personaje);
    });
    
    // Ensamblar la estructura del DOM
    actionsDiv.appendChild(btnFavorito);
    infoDiv.appendChild(h3);
    infoDiv.appendChild(p);
    infoDiv.appendChild(actionsDiv);
    card.appendChild(img);
    card.appendChild(infoDiv);
    
    return card;
}

/**
 * Limpia todos los favoritos
 */
function limpiarTodosFavoritos() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los favoritos?')) {
        favoritos = [];
        guardarFavoritosEnLocalStorage();
        renderizarPersonajes(personajesActuales);
        renderizarFavoritos();
    }
}

/**
 * Guarda favoritos en localStorage
 */
function guardarFavoritosEnLocalStorage() {
    try {
        localStorage.setItem('simpsons-favoritos', JSON.stringify(favoritos));
    } catch (error) {
        console.error('Error al guardar favoritos:', error);
    }
}

/**
 * Carga favoritos desde localStorage
 */
function cargarFavoritosDesdeLocalStorage() {
    try {
        const favoritosGuardados = localStorage.getItem('simpsons-favoritos');
        return favoritosGuardados ? JSON.parse(favoritosGuardados) : [];
    } catch (error) {
        console.error('Error al cargar favoritos:', error);
        return [];
    }
}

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
 */
function mostrarError(mensaje) {
    errorDiv.textContent = mensaje;
    errorDiv.classList.remove('oculto');
    
    // Ocultar el error después de 5 segundos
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
