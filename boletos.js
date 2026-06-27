/**
 * boletos.js - Logica de la pagina de Boletos MNA
 * Maneja la seleccion de tipo de boleto, el formulario y la reserva via PHP
 */

const API_BASE_BOLETOS = '../api';

document.addEventListener('DOMContentLoaded', () => {
    inicializarFAQ();
    inicializarSeleccionBoleto();
    inicializarFormularioBoletos();
    configurarFechaMinima();
});

// =============================
// FECHA MINIMA (hoy)
// =============================
function configurarFechaMinima() {
    const inputFecha = document.getElementById('boleto-fecha');
    if (inputFecha) {
        const hoy = new Date();
        const yyyy = hoy.getFullYear();
        const mm = String(hoy.getMonth() + 1).padStart(2, '0');
        const dd = String(hoy.getDate()).padStart(2, '0');
        inputFecha.min = `${yyyy}-${mm}-${dd}`;
    }
}

// =============================
// SELECCION DE TIPO DE BOLETO
// =============================
function inicializarSeleccionBoleto() {
    const cards = document.querySelectorAll('.boleto-card-nueva');
    const seccionForm = document.getElementById('formulario-boleto-section');
    const btnCancelar = document.getElementById('btn-cancelar-boleto');

    cards.forEach(card => {
        const btn = card.querySelector('.btn-seleccionar-boleto');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            seleccionarTipo(card);
        });
        card.addEventListener('click', () => seleccionarTipo(card));
    });

    if (btnCancelar) {
        btnCancelar.addEventListener('click', () => {
            seccionForm.style.display = 'none';
            cards.forEach(c => c.classList.remove('selected'));
        });
    }
}

function seleccionarTipo(card) {
    const tipo = card.dataset.tipo;
    const precio = parseFloat(card.dataset.precio);
    const seccionForm = document.getElementById('formulario-boleto-section');
    const avisoGratuito = document.getElementById('boleto-aviso-gratuito');

    // Marcar card seleccionada
    document.querySelectorAll('.boleto-card-nueva').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');

    // Llenar datos del formulario
    document.getElementById('boleto-tipo-input').value = tipo;
    document.getElementById('boleto-precio-input').value = precio;
    document.getElementById('form-boleto-tipo-label').textContent = 'Boleto ' + tipo.charAt(0).toUpperCase() + tipo.slice(1);
    document.getElementById('boleto-cantidad').value = 1;
    actualizarTotalBoletos(precio, 1);

    // Mostrar/ocultar aviso gratuito
    if (avisoGratuito) {
        avisoGratuito.style.display = tipo === 'gratuito' ? 'flex' : 'none';
    }

    // Mostrar el formulario con animacion
    seccionForm.style.display = 'block';
    seccionForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// =============================
// CONTROL DE CANTIDAD Y TOTAL
// =============================
function actualizarTotalBoletos(precio, cantidad) {
    const total = precio * cantidad;
    const display = document.getElementById('boleto-total-display');
    if (display) {
        display.textContent = `$${total.toFixed(2)} MXN`;
    }
}

// =============================
// FAQ ACCORDION
// =============================
function inicializarFAQ() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach(item => {
        const pregunta = item.querySelector('.faq-pregunta');
        const respuesta = item.querySelector('.faq-respuesta');
        const icono = pregunta.querySelector('span');

        pregunta.addEventListener('click', () => {
            const estaActivo = item.classList.contains('activo');
            // Cerrar todos
            items.forEach(i => {
                i.classList.remove('activo');
                const r = i.querySelector('.faq-respuesta');
                const ic = i.querySelector('.faq-pregunta span');
                if (r) r.style.display = 'none';
                if (ic) ic.textContent = '+';
            });
            // Abrir el clickeado si no estaba activo
            if (!estaActivo) {
                item.classList.add('activo');
                if (respuesta) respuesta.style.display = 'block';
                if (icono) icono.textContent = '−';
            }
        });
    });
}

// =============================
// FORMULARIO DE BOLETOS (FETCH)
// =============================
function inicializarFormularioBoletos() {
    const form = document.getElementById('form-boletos');
    const cantidadInput = document.getElementById('boleto-cantidad');
    const menosBtn = document.getElementById('boleto-cantidad-menos');
    const masBtn = document.getElementById('boleto-cantidad-mas');

    // Actualizar total al cambiar cantidad
    if (cantidadInput) {
        cantidadInput.addEventListener('input', () => {
            const precio = parseFloat(document.getElementById('boleto-precio-input').value) || 0;
            const cantidad = parseInt(cantidadInput.value) || 1;
            actualizarTotalBoletos(precio, cantidad);
        });
    }

    if (menosBtn) {
        menosBtn.addEventListener('click', () => {
            const val = parseInt(cantidadInput.value);
            if (val > 1) {
                cantidadInput.value = val - 1;
                cantidadInput.dispatchEvent(new Event('input'));
            }
        });
    }

    if (masBtn) {
        masBtn.addEventListener('click', () => {
            const val = parseInt(cantidadInput.value);
            if (val < 20) {
                cantidadInput.value = val + 1;
                cantidadInput.dispatchEvent(new Event('input'));
            }
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btnTexto = document.querySelector('.btn-texto-b');
            const btnSpinner = document.querySelector('.btn-spinner-b');
            const btnSubmit = document.getElementById('btn-reservar-boleto');

            btnTexto.textContent = 'Procesando...';
            btnSpinner.style.display = 'inline-block';
            btnSubmit.disabled = true;

            const datos = {
                tipo_boleto: document.getElementById('boleto-tipo-input').value,
                cantidad: document.getElementById('boleto-cantidad').value,
                nombre_cliente: document.getElementById('boleto-nombre').value.trim(),
                email_cliente: document.getElementById('boleto-email').value.trim(),
                telefono: document.getElementById('boleto-telefono').value.trim(),
                fecha_visita: document.getElementById('boleto-fecha').value,
            };

            try {
                const respuesta = await fetch(`${API_BASE_BOLETOS}/comprar_boleto.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datos),
                });

                const resultado = await respuesta.json();

                if (resultado.success) {
                    mostrarExitoBoleto(resultado);
                } else {
                    alert('Error: ' + resultado.error);
                }
            } catch (err) {
                alert('Error de conexion. Asegurate de que XAMPP este activo y la base de datos inicializada.');
                console.error(err);
            } finally {
                btnTexto.textContent = 'Confirmar reserva';
                btnSpinner.style.display = 'none';
                btnSubmit.disabled = false;
            }
        });
    }

    // Modal de exito
    const btnCerrarExito = document.getElementById('btn-cerrar-exito-boleto');
    if (btnCerrarExito) {
        btnCerrarExito.addEventListener('click', () => {
            const overlay = document.getElementById('modal-exito-boleto');
            overlay.classList.remove('activo');
            document.body.classList.remove('lightbox-open');
            setTimeout(() => { overlay.style.display = 'none'; }, 300);
        });
    }
}

function mostrarExitoBoleto(resultado) {
    const overlay = document.getElementById('modal-exito-boleto');
    const detalles = document.getElementById('exito-detalles-boleto');

    if (detalles) {
        detalles.innerHTML = `
            <strong>Numero de confirmacion:</strong> ${resultado.numero_confirmacion}<br>
            <strong>Tipo de boleto:</strong> ${resultado.tipo}<br>
            <strong>Cantidad:</strong> ${resultado.cantidad} boleto(s)<br>
            <strong>Fecha de visita:</strong> ${resultado.fecha_visita}<br>
            <strong>Total:</strong> $${resultado.total} MXN
        `;
    }

    overlay.style.display = 'flex';
    void overlay.offsetWidth;
    overlay.classList.add('activo');
    document.body.classList.add('lightbox-open');

    // Resetear formulario
    document.getElementById('form-boletos').reset();
    document.getElementById('formulario-boleto-section').style.display = 'none';
    document.querySelectorAll('.boleto-card-nueva').forEach(c => c.classList.remove('selected'));
}
