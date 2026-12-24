document.addEventListener('DOMContentLoaded', () => {
    // URL del repositorio de GitHub (Formato: usuario/repositorio)
    const repoPath = 'Steykel/LFZ-Launcher-Java'; 
    const apiUrl = `https://api.github.com/repos/${repoPath}/releases/latest`;

    // Detectar Sistema Operativo
    const platform = window.navigator.platform.toLowerCase();
    const isWindows = platform.indexOf('win') > -1;

    // Elementos del DOM
    const versionLabel = document.getElementById('latest-version');
    const btnHeroDownload = document.getElementById('btn-hero-download');
    const btnFinalDownload = document.getElementById('btn-final-download');

    // Cambiar texto de los botones si no es Windows
    if (!isWindows) {
        if (btnHeroDownload) btnHeroDownload.innerHTML = '<i class="ph-bold ph-warning"></i> Descargar (Solo Windows)';
        if (btnFinalDownload) btnFinalDownload.innerHTML = '<i class="ph-bold ph-warning"></i> Descargar (Solo Windows)';
    }

    // Obtener la última versión desde GitHub Releases (solo en páginas con versión/descarga)
    if (versionLabel || btnHeroDownload || btnFinalDownload) {
        fetch(apiUrl)
            .then(response => {
                if (!response.ok) throw new Error('No se pudo cargar la versión');
                return response.json();
            })
            .then(data => {
                const versionName = data.name || data.tag_name;
                if (versionLabel) {
                    versionLabel.textContent = versionName;
                    versionLabel.style.color = 'var(--primary)';
                }

                // Buscar el archivo .exe en los assets del release
                const exeAsset = data.assets ? data.assets.find(asset => asset.name.endsWith('.exe')) : null;

                if (exeAsset) {
                    if (btnHeroDownload) {
                        btnHeroDownload.href = exeAsset.browser_download_url;
                        btnHeroDownload.style.boxShadow = '0 0 20px rgba(230, 57, 70, 0.38)';
                    }
                    if (btnFinalDownload) {
                        btnFinalDownload.href = exeAsset.browser_download_url;
                    }
                }
            })
            .catch(error => {
                console.error('Error obteniendo release de GitHub:', error);
                if (versionLabel) {
                    versionLabel.textContent = 'LFZ Launcher v1.3.24';
                }
            });
    }

    // Menú móvil responsive
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const opened = navLinks.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', opened ? 'true' : 'false');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Selector de capturas reales del launcher en Hero
    const showcaseImg = document.getElementById('hero-showcase-img');
    const showcaseTabs = document.querySelectorAll('.mockup-tab');
    if (showcaseImg && showcaseTabs.length > 0) {
        showcaseTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const nextSrc = tab.getAttribute('data-src');
                const nextAlt = tab.getAttribute('data-alt');
                if (!nextSrc || showcaseImg.getAttribute('src') === nextSrc) return;
                showcaseTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                showcaseImg.style.opacity = '0.35';
                showcaseImg.setAttribute('src', nextSrc);
                if (nextAlt) showcaseImg.setAttribute('alt', nextAlt);
                setTimeout(() => { showcaseImg.style.opacity = '1'; }, 120);
            });
        });
    }

    // Búsqueda y filtrado en Tutoriales
    const searchInput = document.getElementById('tutorial-search');
    const searchClear = document.getElementById('tutorial-search-clear');
    const filterPills = document.querySelectorAll('.filter-pill');
    const featuredCard = document.getElementById('featured-tutorial-card');
    const tutorialCards = Array.from(document.querySelectorAll('.tutorial-card'));
    const countLabel = document.getElementById('tutorials-count');
    const emptyState = document.getElementById('tutorials-empty');
    const resetBtn = document.getElementById('tutorials-reset');

    if (tutorialCards.length > 0) {
        let activeCategory = 'all';

        const applyTutorialFilter = () => {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            if (searchClear) {
                searchClear.classList.toggle('visible', query.length > 0);
            }

            let visibleTotal = 0;

            if (featuredCard) {
                const fCat = featuredCard.getAttribute('data-category') || '';
                const fText = featuredCard.textContent.toLowerCase();
                const catMatch = activeCategory === 'all' || fCat === activeCategory;
                const textMatch = !query || fText.includes(query);
                const showFeatured = catMatch && textMatch;
                featuredCard.style.display = showFeatured ? 'grid' : 'none';
                if (showFeatured) visibleTotal++;
            }

            tutorialCards.forEach(card => {
                const cat = card.getAttribute('data-category') || '';
                const text = card.textContent.toLowerCase();
                const catMatch = activeCategory === 'all' || cat === activeCategory;
                const textMatch = !query || text.includes(query);
                const show = catMatch && textMatch;
                card.style.display = show ? 'flex' : 'none';
                if (show) visibleTotal++;
            });

            if (countLabel) {
                countLabel.textContent = visibleTotal === 1
                    ? 'Mostrando 1 guía'
                    : `Mostrando ${visibleTotal} guías`;
            }
            if (emptyState) {
                emptyState.classList.toggle('visible', visibleTotal === 0);
            }
        };

        filterPills.forEach(pill => {
            pill.addEventListener('click', () => {
                filterPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                activeCategory = pill.getAttribute('data-filter') || 'all';
                applyTutorialFilter();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', applyTutorialFilter);
        }
        if (searchClear) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                searchInput.focus();
                applyTutorialFilter();
            });
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (searchInput) searchInput.value = '';
                activeCategory = 'all';
                filterPills.forEach(p => p.classList.toggle('active', p.getAttribute('data-filter') === 'all'));
                applyTutorialFilter();
            });
        }
        applyTutorialFilter();
    }

    // Efecto simple de scroll suave (Smooth Scroll)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Si el href cambió a una URL (como el botón de descarga), no interceptar
            if (!href.startsWith('#')) return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if(target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // --- Animación de Partículas de Fondo ---
    const canvas = document.getElementById('particles-bg');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }

        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 1 - 0.5;
                this.speedY = Math.random() * 1 - 0.5;
                // Colores carmesí/oscuros para que combine con el diseño del launcher
                const colors = ['rgba(230, 57, 70, 0.42)', 'rgba(200, 35, 51, 0.3)', 'rgba(255, 255, 255, 0.08)'];
                this.color = colors[Math.floor(Math.random() * colors.length)];
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < 0 || this.x > width) this.speedX *= -1;
                if (this.y < 0 || this.y > height) this.speedY *= -1;
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Crear partículas (ajustar cantidad según el tamaño de pantalla)
        const particleCount = Math.min(100, Math.floor(width / 15));
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
                
                // Conectar partículas cercanas con una línea sutil
                for (let j = i; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < 120) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(230, 57, 70, ${0.09 - distance/1350})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }
        animate();
    }
});
