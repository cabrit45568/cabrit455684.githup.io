/**
 * Lógica para la interactividad del Museo
 */
document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header-principal');

    // Efecto de scroll para el header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Refuerzo para asegurar que el video se repita en bucle y siempre inicie
    const videoIntro = document.querySelector('.video-fondo');
    
    if (videoIntro) {
        // Intentamos forzar la reproducción por si el navegador la bloqueó
        videoIntro.play().catch(() => {
            console.warn("Autoplay bloqueado por el navegador. El video iniciará al interactuar.");
        });

        // Refuerzo manual del bucle (loop) por si el atributo HTML falla
        videoIntro.addEventListener('ended', () => {
            videoIntro.play();
        });

        // Detector de errores para depuración
        videoIntro.addEventListener('error', () => {
            console.error("Error: No se encontró el video en 'Videos/VideoIntro1.mp4' o el formato no es compatible.");
        });
    }

    // --- Lógica del Lightbox (Galería) ---
    const body = document.body;
    
    // Crear contenedor de lightbox en el DOM
    const lightboxOverlay = document.createElement('div');
    lightboxOverlay.classList.add('lightbox-overlay');
    lightboxOverlay.innerHTML = `
        <div class="lightbox-close">&times;</div>
        <img class="lightbox-img-content" src="" alt="Vista ampliada">
    `;
    body.appendChild(lightboxOverlay);

    const lightboxImg = lightboxOverlay.querySelector('.lightbox-img-content');
    const closeBtn = lightboxOverlay.querySelector('.lightbox-close');

    // Seleccionamos todas las imágenes dentro de 'main' que no sean fondos de video
    const allImages = document.querySelectorAll('main img:not(.no-lightbox)');

    allImages.forEach(img => {
        // Añadimos clase para cursor de zoom
        img.classList.add('lightbox-trigger');
        
        img.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation(); // Prevenir burbujeo
            
            lightboxImg.src = img.src;
            lightboxOverlay.style.display = 'flex'; // Primero hacemos visible el contenedor
            body.classList.add('lightbox-open');
            
            // Forzamos un reflow para que la transición de opacidad funcione al cambiar de display:none a flex
            void lightboxOverlay.offsetWidth;
            
            lightboxOverlay.classList.add('active');
        });
    });

    // Cerrar lightbox
    const closeLightbox = () => {
        lightboxOverlay.classList.remove('active');
        body.classList.remove('lightbox-open');
        setTimeout(() => { 
            lightboxOverlay.style.display = 'none'; 
            lightboxImg.src = ''; 
        }, 300); // Esperar a que termine la transición de opacidad (0.3s)
    };

    closeBtn.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', (e) => {
        if(e.target === lightboxOverlay) closeLightbox();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxOverlay.classList.contains('active')) {
            closeLightbox();
        }
    });

    // --- Lógica de Scroll Reveal (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Solo animar una vez
            }
        });
    };

    const revealOptions = {
        threshold: 0.15, // Porcentaje del elemento visible antes de activar
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
    
    revealElements.forEach(el => revealObserver.observe(el));
});