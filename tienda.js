/**
 * tienda.js - Logica de la Tienda MNA
 * Carga productos desde la API PHP, maneja filtros y el modal de compra
 */

// Cambiar esta URL al hostname correcto segun donde este en XAMPP
// Ejemplo: http://localhost/MNA_HTML/MNA_HTML/api/
const API_BASE = '../api';

let todosLosProductos = [];
let productoSeleccionado = null;

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    inicializarFiltros();
    inicializarModal();
    inicializarFormulario();
});

// =============================
// CARGA DE PRODUCTOS DESDE API
// =============================
async function cargarProductos() {
    const loading = document.getElementById('tienda-loading');
    const grid = document.getElementById('productos-grid');
    const errorDiv = document.getElementById('tienda-error');

    try {
        const respuesta = await fetch(`${API_BASE}/get_productos.php`);
        if (!respuesta.ok) throw new Error('Error HTTP: ' + respuesta.status);

        const datos = await respuesta.json();

        if (!datos.success) throw new Error(datos.error || 'Error desconocido');

        todosLosProductos = datos.data;

        // Actualizar contador
        const contadorEl = document.getElementById('total-productos');
        if (contadorEl) contadorEl.textContent = todosLosProductos.length;

        renderizarProductos(todosLosProductos);

        loading.style.display = 'none';
        grid.style.display = 'grid';

    } catch (err) {
        console.error('Error al cargar productos:', err);
        loading.style.display = 'none';
        errorDiv.style.display = 'flex';
    }
}

// =============================
// RENDERIZAR PRODUCTOS
// =============================
function renderizarProductos(productos) {
    const grid = document.getElementById('productos-grid');
    grid.innerHTML = '';

    if (productos.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:4rem 0; color:var(--text-secondary);">
            <p>No hay productos en esta categoria.</p>
        </div>`;
        return;
    }

    productos.forEach((producto, i) => {
        const precio = parseFloat(producto.precio);
        const card = document.createElement('article');
        card.className = 'producto-card reveal';
        card.style.transitionDelay = `${(i % 4) * 0.07}s`;
        card.dataset.categoria = producto.categoria;
        card.dataset.id = producto.id;

        card.innerHTML = `
            <div class="producto-card-imagen">
                <img src="${producto.imagen_url}" alt="${escHTML(producto.nombre)}" loading="lazy" class="no-lightbox">
                <span class="producto-badge">${escHTML(producto.categoria)}</span>
            </div>
            <div class="producto-card-cuerpo">
                <h3 class="producto-nombre">${escHTML(producto.nombre)}</h3>
                <p class="producto-descripcion">${escHTML(producto.descripcion)}</p>
                <div class="producto-footer">
                    <span class="producto-precio">$${precio.toFixed(2)}</span>
                    <button class="btn-comprar-card" data-id="${producto.id}" aria-label="Comprar ${escHTML(producto.nombre)}">
                        Comprar
                    </button>
                </div>
            </div>
        `;

        // Abrir modal al hacer click en el boton de compra
        card.querySelector('.btn-comprar-card').addEventListener('click', (e) => {
            e.stopPropagation();
            abrirModal(producto);
        });

        // Abrir modal al hacer click en la card
        card.addEventListener('click', () => abrirModal(producto));

        grid.appendChild(card);
    });

    // Activar animaciones de scroll reveal para las nuevas cards
    activarReveal();
}

// =============================
// FILTROS DE CATEGORIA
// =============================
function inicializarFiltros() {
    const botones = document.querySelectorAll('.filtro-btn');
    botones.forEach(btn => {
        btn.addEventListener('click', () => {
            botones.forEach(b => b.classList.remove('activo'));
            btn.classList.add('activo');

            const filtro = btn.dataset.filtro;
            if (filtro === 'todos') {
                renderizarProductos(todosLosProductos);
            } else {
                const filtrados = todosLosProductos.filter(p => p.categoria === filtro);
                renderizarProductos(filtrados);
            }
        });
    });
}

// =============================
// MODAL DE COMPRA
// =============================
function inicializarModal() {
    const overlay = document.getElementById('modal-compra');
    const btnCerrar = document.getElementById('modal-cerrar');

    btnCerrar.addEventListener('click', cerrarModal);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) cerrarModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModal();
    });

    // Controles de cantidad
    document.getElementById('cantidad-menos').addEventListener('click', () => {
        const input = document.getElementById('compra-cantidad');
        const val = parseInt(input.value);
        if (val > 1) {
            input.value = val - 1;
            actualizarTotal();
        }
    });

    document.getElementById('cantidad-mas').addEventListener('click', () => {
        const input = document.getElementById('compra-cantidad');
        const val = parseInt(input.value);
        if (val < 10) {
            input.value = val + 1;
            actualizarTotal();
        }
    });

    document.getElementById('compra-cantidad').addEventListener('input', actualizarTotal);
}

function abrirModal(producto) {
    productoSeleccionado = producto;
    const overlay = document.getElementById('modal-compra');
    const precio = parseFloat(producto.precio);

    // Llenar datos del modal
    document.getElementById('modal-img').src = producto.imagen_url;
    document.getElementById('modal-img').alt = producto.nombre;
    document.getElementById('modal-categoria').textContent = producto.categoria;
    document.getElementById('modal-titulo').textContent = producto.nombre;
    document.getElementById('modal-descripcion').textContent = producto.descripcion;
    document.getElementById('modal-precio').textContent = `$${precio.toFixed(2)}`;
    document.getElementById('input-producto-id').value = producto.id;
    document.getElementById('input-producto-precio').value = precio;

    // Reset formulario
    document.getElementById('form-compra').reset();
    document.getElementById('compra-cantidad').value = 1;
    actualizarTotal();

    // Mostrar modal
    overlay.style.display = 'flex';
    void overlay.offsetWidth;
    overlay.classList.add('activo');
    document.body.classList.add('lightbox-open');
}

function cerrarModal() {
    const overlay = document.getElementById('modal-compra');
    overlay.classList.remove('activo');
    document.body.classList.remove('lightbox-open');
    setTimeout(() => { overlay.style.display = 'none'; }, 300);
}

function actualizarTotal() {
    if (!productoSeleccionado) return;
    const precio = parseFloat(productoSeleccionado.precio);
    const cantidad = parseInt(document.getElementById('compra-cantidad').value) || 1;
    const total = precio * cantidad;
    document.getElementById('resumen-total').textContent = `$${total.toFixed(2)}`;
}

// =============================
// FORMULARIO DE COMPRA (FETCH)
// =============================
function inicializarFormulario() {
    document.getElementById('form-compra').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const btnText = document.querySelector('.btn-texto');
        const btnSpinner = document.querySelector('.btn-spinner');
        const btnSubmit = document.getElementById('btn-comprar-submit');

        // UI de carga
        btnText.textContent = 'Procesando...';
        btnSpinner.style.display = 'inline-block';
        btnSubmit.disabled = true;

        const datos = {
            producto_id: document.getElementById('input-producto-id').value,
            nombre_cliente: document.getElementById('compra-nombre').value.trim(),
            email_cliente: document.getElementById('compra-email').value.trim(),
            telefono: document.getElementById('compra-telefono').value.trim(),
            cantidad: document.getElementById('compra-cantidad').value,
        };

        try {
            const respuesta = await fetch(`${API_BASE}/comprar_producto.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos),
            });

            const resultado = await respuesta.json();

            if (resultado.success) {
                cerrarModal();
                mostrarExito({
                    titulo: '¡Compra confirmada!',
                    mensaje: resultado.mensaje,
                    detalles: `
                        <strong>Producto:</strong> ${resultado.producto}<br>
                        <strong>Total pagado:</strong> $${resultado.total} MXN<br>
                        <strong>ID de orden:</strong> #${resultado.venta_id}<br>
                        <strong>Correo:</strong> ${datos.email_cliente}
                    `,
                });
            } else {
                alert('Error: ' + resultado.error);
            }
        } catch (err) {
            alert('Error de conexion. Asegurate de que XAMPP este activo y la base de datos inicializada.');
            console.error(err);
        } finally {
            btnText.textContent = 'Confirmar compra';
            btnSpinner.style.display = 'none';
            btnSubmit.disabled = false;
        }
    });
}

// =============================
// MODAL DE EXITO
// =============================
function mostrarExito({ titulo, mensaje, detalles }) {
    const overlay = document.getElementById('modal-exito');
    document.querySelector('.modal-exito-contenedor h2').textContent = titulo;
    document.getElementById('exito-mensaje').textContent = mensaje;
    document.getElementById('exito-detalles').innerHTML = detalles;

    overlay.style.display = 'flex';
    void overlay.offsetWidth;
    overlay.classList.add('activo');
    document.body.classList.add('lightbox-open');

    document.getElementById('btn-cerrar-exito').onclick = () => {
        overlay.classList.remove('activo');
        document.body.classList.remove('lightbox-open');
        setTimeout(() => { overlay.style.display = 'none'; }, 300);
    };
}

// =============================
// SCROLL REVEAL PARA NUEVAS CARDS
// =============================
function activarReveal() {
    const elements = document.querySelectorAll('.reveal:not([data-observed])');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => {
        el.setAttribute('data-observed', '1');
        observer.observe(el);
    });
}

// Escape HTML para prevenir XSS
function escHTML(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str || ''));
    return d.innerHTML;
}
