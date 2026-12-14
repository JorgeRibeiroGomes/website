document.addEventListener('DOMContentLoaded', () => {
    
    // --- NAVBAR SCROLL ---
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        });
    }

    // --- MENU LATERAL ---
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const sideMenu = document.getElementById('side-menu');
    const closeMenu = document.getElementById('close-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const menuLinks = sideMenu ? sideMenu.querySelectorAll('a') : [];

    if (hamburgerBtn && sideMenu && menuOverlay) {
        hamburgerBtn.addEventListener('click', () => {
            sideMenu.classList.add('active');
            menuOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
        const closeSideMenu = () => {
            sideMenu.classList.remove('active');
            menuOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        };
        closeMenu.addEventListener('click', closeSideMenu);
        menuOverlay.addEventListener('click', closeSideMenu);
        menuLinks.forEach(link => link.addEventListener('click', closeSideMenu));
    }

    // --- FRASE ANIMADA ---
    const marqueeText = document.getElementById('marqueeText');
    if (marqueeText) {
        function animateMarquee() {
            marqueeText.style.transition = 'none';
            marqueeText.style.transform = 'translateX(100%)';
            void marqueeText.offsetWidth; 
            marqueeText.style.transition = 'transform 8s linear';
            marqueeText.style.transform = 'translateX(-100%)';
        }
        animateMarquee();
        marqueeText.addEventListener('transitionend', () => setTimeout(animateMarquee, 1000));
    }

    // --- GLITCH (Função Reutilizável) ---
    function initGlitch(hostId) {
        const host = document.getElementById(hostId);
        if (!host) return;
        
        const TEXT = host.dataset.text, COLOR = host.dataset.color, FONT = host.dataset.font, WEIGHT = host.dataset.weight;
        const canvas = document.createElement('canvas');
        host.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        const src = document.createElement('canvas');
        const sctx = src.getContext('2d');
        let W, H, dpr, box;

        function layout() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const r = host.getBoundingClientRect();
            // Se a largura for 0 (escondido no mobile), não faz nada
            if (r.width === 0) return; 
            
            W = canvas.width = src.width = Math.round(r.width * dpr);
            H = canvas.height = src.height = Math.round(r.height * dpr);
            let size = H * 0.6;
            sctx.font = `${WEIGHT} ${size}px ${FONT}`;
            const w = sctx.measureText(TEXT).width;
            if (w > W * 0.95) size = size * (W * 0.95) / w;
            sctx.clearRect(0, 0, W, H);
            sctx.font = `${WEIGHT} ${size}px ${FONT}`;
            sctx.fillStyle = COLOR;
            sctx.textAlign = 'left';
            sctx.textBaseline = 'middle';
            sctx.fillText(TEXT.toUpperCase(), 0, H / 2);
            const tw = sctx.measureText(TEXT.toUpperCase()).width;
            box = { x: 0, y: H / 2 - size * 0.6, w: tw, h: size * 1.2 };
            draw(0);
        }
        const rnd = (a, b) => a + Math.random() * (b - a);
        const pick = arr => arr[(Math.random() * arr.length) | 0];
        const COLORS = ['#ff2a2a', '#22ff55', '#2a4bff', '#ffffff', '#ffe600', '#ff2af0', '#00e5ff', '#888'];
        let burst = null, nextBurst = performance.now() + 1000;
        
        function startBurst(now) {
            burst = { t0: now, dur: rnd(400, 800), dir: Math.random() < 0.5 ? 1 : -1, width: rnd(0.2, 0.4), from: rnd(-0.1, 0.3), to: rnd(0.7, 1.1) };
        }
        function draw(p) {
            if (!box || W === 0) return; // Segurança
            ctx.clearRect(0, 0, W, H);
            if (!burst) { ctx.drawImage(src, 0, 0); return; }
            const env = Math.sin(Math.PI * p);
            let c = burst.from + (burst.to - burst.from) * p;
            if (burst.dir < 0) c = 1 - c;
            const cx = box.x + box.w * c;
            const half = box.w * burst.width * (0.5 + 0.5 * env);
            const x0 = Math.max(box.x, cx - half), x1 = Math.min(box.x + box.w, cx + half);
            const band = Math.max(1, Math.round(2 * dpr));
            for (let y = 0; y < H; y += band) {
                let dx = 0;
                if (y > box.y && y < box.y + box.h && Math.random() < 0.2 * env) dx = rnd(-5, 5) * dpr * env;
                ctx.drawImage(src, 0, y, W, band, 0, y, W, band);
                if (dx && x1 > x0) {
                    ctx.clearRect(x0, y, x1 - x0, band);
                    ctx.drawImage(src, x0, y, x1 - x0, band, x0 + dx, y, x1 - x0, band);
                }
            }
            if (x1 <= x0) return;
            const bs = Math.max(1, Math.round(1.5 * dpr));
            const cols = Math.ceil((x1 - x0) / bs), rows = Math.ceil(box.h / bs);
            for (let i = 0; i < cols; i++) {
                const x = x0 + i * bs;
                const fall = 1 - Math.abs((x - cx) / half);
                const dens = Math.max(0, fall) * env * 0.6;
                for (let j = 0; j < rows; j++) {
                    if (Math.random() > dens) continue;
                    const y = box.y + j * bs;
                    ctx.fillStyle = `rgb(${(Math.random()*255)|0},${(Math.random()*255)|0},${(Math.random()*255)|0})`;
                    ctx.fillRect(x, y, bs, bs);
                }
            }
            const streaks = Math.round(5 * env);
            for (let k = 0; k < streaks; k++) {
                const y = box.y + Math.random() * box.h;
                const len = rnd(10, 50) * dpr;
                const side = burst.dir > 0 ? x0 - len : x1;
                ctx.fillStyle = pick(COLORS);
                ctx.fillRect(side, y, len, Math.max(1, Math.round(rnd(1, 2) * dpr)));
            }
        }
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        function frame(now) {
            if (!reduce) {
                if (!burst && now > nextBurst) startBurst(now);
                if (burst) {
                    const p = (now - burst.t0) / burst.dur;
                    if (p >= 1) { burst = null; nextBurst = now + rnd(2000, 4000); draw(0); } 
                    else draw(p);
                }
            }
            requestAnimationFrame(frame);
        }
        
        // Garante que a fonte está carregada antes de desenhar
        (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { layout(); requestAnimationFrame(frame); });
        window.addEventListener('resize', layout);
    }

    // Inicia os dois glitches
    initGlitch('glitchNavbar');
    initGlitch('glitchHero');


    // =========================================
    // DADOS DOS VÍDEOS (LISTA FINAL COM IDs)
    // =========================================
    const videosData = {
        videoclips: [
            { id: "UpWANSBgwM4", title: "BAD GUY (billie eilish vers)" },
            { id: "KF9ddf7MFuQ", title: "SAMBA DE LA MUERTE" },
            { id: "LTlUQCSLrhs", title: "TAKE ME BACK" },
            { id: "XYicfNKlyHI", title: "X'MAS TIME" },
            { id: "quda5t5RRvo", title: "A.I." },
            { id: "PFJJNCM4UXU", title: "TUTTI L'ORCHESTRA" },
            { id: "tjp2tSdz_ZY", title: "OLHOS NOS OLHOS (crime loucura vers.)" },
            { id: "C1RfArS5Vk0", title: "BEHIND THE SCENES" },
            { id: "hil1LdlqKHI", title: "MIRORBALL (A.I. vers)" },
            { id: "jtd6tewHlJQ", title: "PUEBLO GUERRERO (A.I. vers)" },
            { id: "2zdhipTPZs0", title: "THE DEVIL IS MONEY" },
            { id: "X6e8LuIDU3s", title: "CAPITALISM NO" }
        ],
        albums: [
            { id: "jqvZEFupyC4", title: "A STONE IN YOUR SHOE" },
            { id: "nc2yEPPsO_w&t", title: "ALONE E.P." },
            { id: "NfHk-GB5PWI", title: "BEHIND THE SCENES E.P." },
            { id: null, title: "NOVO ALBUM" }
        ],
        bastidores: [
            { id: "sGZAlYGpENI", title: "MAKING OF 2.0" },
            { id: "qo3sTqdCLLg", title: "HIGHER MAN LIVE" },
            { id: "uZjWbROoJbo", title: "CAMINHAR COM O DIABO feat O HOMEM DA CARABINA" },
            { id: "oO9ny4OJ0yY", title: "PENDULUM feat O HOMEM DA CARABINA" }
        ],
        live: [
            { id: "1c76bM-CwtI", title: "CINE-TEATRO C.B. 2021" },
            { id: "7TXYZKPletE", title: "CLUBE DE CASTELO BRANCO" },
            { id: "IUyfPFwNf1A", title: "A.I. LIVE IN COIMBRA" },
            { id: "hg271hHTMuE", title: "APURAMENTO PARA A FINAL DE COROIOS 2022" },
            { id: "GA12IQ9kvtk", title: "FINAL DE COROIOS 2022" },
            { id: "W-AYKfzpsgg", title: "AJL ALPALHÃO" },
            { id: "LY7bjlpR8Xo", title: "X-TREAM BAR" }
        ],
        bandstuff: [
            { id: "mSgAaQM5d1I", title: "A STONE IN YOUR SHOE - STORYES" },
            { id: "VXYb0XSGOnQ", title: "RECONQUISTA TV" },
            { id: "HG0tlyQvvTc", title: "ROCK REMEMBER - BARBAS & CARTEIRO" },
            { id: "oO9ny4OJ0yY", title: "PENDULUM feat O HOMEM DA CARABINA" }
        ]
    };

    // --- FUNÇÃO PARA GERAR OS CARROSSÉIS ---
    function renderCarousel(trackId, dataArray, categoryName) {
        const track = document.getElementById(trackId);
        if (!track) return;

        dataArray.forEach(video => {
            const card = document.createElement('div');
            
            if (video.id) {
                card.className = 'video-card';
                card.dataset.videoId = video.id;
                card.innerHTML = `
                    <div class="video-thumbnail">
                        <img src="https://img.youtube.com/vi/${video.id}/hqdefault.jpg" 
                             onerror="this.src='https://img.youtube.com/vi/${video.id}/mqdefault.jpg'; this.onerror=null;" 
                             alt="${video.title}">
                        <div class="play-overlay"><i class="fas fa-play"></i></div>
                    </div>
                    <div class="video-info">
                        <h3>${video.title}</h3>
                        <p>${categoryName}</p>
                    </div>
                `;
            } else {
                card.className = 'video-card coming-soon';
                card.innerHTML = `
                    <div class="video-thumbnail">
                        <img src="https://via.placeholder.com/480x360/1a1a1a/666?text=Brevemente" alt="Brevemente">
                        <div class="coming-soon-badge">Brevemente</div>
                    </div>
                    <div class="video-info">
                        <h3>${video.title}</h3>
                        <p>${categoryName}</p>
                    </div>
                `;
            }
            track.appendChild(card);
        });
    }

    // --- RENDERIZAR OS CARROSSÉIS ---
    if (document.getElementById('videoclips-track')) {
        renderCarousel('videoclips-track', videosData.videoclips, 'Videoclipe Oficial');
        renderCarousel('albums-track', videosData.albums, 'Álbum Completo');
        renderCarousel('bastidores-track', videosData.bastidores, 'Behind the Scenes');
        renderCarousel('live-track', videosData.live, 'Live Performance');
        renderCarousel('bandstuff-track', videosData.bandstuff, 'Band Stuff');
    }

    // --- LÓGICA DOS CARROSSÉIS (SCROLL) ---
    const carouselWrappers = document.querySelectorAll('.carousel-wrapper');
    carouselWrappers.forEach(wrapper => {
        const track = wrapper.querySelector('.carousel-track');
        const prevBtn = wrapper.querySelector('.carousel-btn.prev');
        const nextBtn = wrapper.querySelector('.carousel-btn.next');
        const scrollAmount = 345;

        if (nextBtn) nextBtn.addEventListener('click', () => track.scrollBy({ left: scrollAmount, behavior: 'smooth' }));
        if (prevBtn) prevBtn.addEventListener('click', () => track.scrollBy({ left: -scrollAmount, behavior: 'smooth' }));
    });

    // --- LÓGICA DO MODAL DE VÍDEO ---
    document.body.addEventListener('click', (e) => {
        const card = e.target.closest('.video-card:not(.coming-soon)');
        if (card && card.dataset.videoId) {
            const videoId = card.dataset.videoId;
            const videoModal = document.getElementById('videoModal');
            const iframeContainer = document.getElementById('iframeContainer');
            
            if (videoModal && iframeContainer) {
                const iframe = document.createElement('iframe');
                iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
                iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
                iframe.allowFullscreen = true;
                
                iframeContainer.innerHTML = '';
                iframeContainer.appendChild(iframe);
                videoModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }
    });

    const videoModal = document.getElementById('videoModal');
    const closeModal = document.getElementById('closeModal');
    const iframeContainer = document.getElementById('iframeContainer');

    if (closeModal && videoModal) {
        const closeVideoModal = () => {
            videoModal.classList.remove('active');
            iframeContainer.innerHTML = '';
            document.body.style.overflow = 'auto';
        };
        closeModal.addEventListener('click', closeVideoModal);
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) closeVideoModal();
        });
    }

    // --- LÓGICA DA GALERIA (LIGHTBOX) ---
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    
    let currentImageIndex = 0;
    const imageSources = Array.from(galleryItems).map(img => img.src);

    if (galleryItems.length > 0 && lightbox) {
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                currentImageIndex = index;
                lightboxImg.src = imageSources[currentImageIndex];
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });

        const closeLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        };

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        const showNextImage = () => {
            currentImageIndex = (currentImageIndex + 1) % imageSources.length;
            lightboxImg.src = imageSources[currentImageIndex];
        };

        const showPrevImage = () => {
            currentImageIndex = (currentImageIndex - 1 + imageSources.length) % imageSources.length;
            lightboxImg.src = imageSources[currentImageIndex];
        };

        lightboxNext.addEventListener('click', showNextImage);
        lightboxPrev.addEventListener('click', showPrevImage);

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'ArrowRight') showNextImage();
            if (e.key === 'ArrowLeft') showPrevImage();
            if (e.key === 'Escape') closeLightbox();
        });
    }

    // --- LÓGICA DO MODAL DE CONTACTO ---
    const openContactModalBtn = document.getElementById('openContactModal');
    const openContactModalHeroBtn = document.getElementById('openContactModalHero');
    const contactModal = document.getElementById('contactModal');
    const closeContactModalBtn = document.getElementById('closeContactModal');

    if (contactModal) {
        const openModal = (e) => {
            if(e) e.preventDefault();
            contactModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        if (openContactModalBtn) openContactModalBtn.addEventListener('click', openModal);
        if (openContactModalHeroBtn) openContactModalHeroBtn.addEventListener('click', openModal);
        
        if (closeContactModalBtn) {
            closeContactModalBtn.addEventListener('click', () => {
                contactModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        }

        contactModal.addEventListener('click', (e) => {
            if (e.target === contactModal) {
                contactModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && contactModal.classList.contains('active')) {
                contactModal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    }

    // --- BOTÃO VOLTAR AO TOPO ---
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) backToTopBtn.classList.add('show');
            else backToTopBtn.classList.remove('show');
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});