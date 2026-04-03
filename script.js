/* 
  Prabha Agencies - Main Script (V2 - Carousel)
*/

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const projectsContainer = document.getElementById('projects-container');

    // 1. Sticky Navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // 2. Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 3. Project Management
    const defaultProjects = [
        {
            id: 1,
            title: "Villa, Madampakkam",
            description: "Elegant 3BHK completed with premium building materials and luxury finishes.",
            images: ["assets/villa.png", "assets/hero.png"], // Multi-image by default
            status: "Completed"
        },
        {
            id: 2,
            title: "Residential Complex",
            description: "Modern multi-story steel frame structure with a sophisticated facade.",
            images: ["assets/residential.png"],
            status: "Completed"
        },
        {
            id: 3,
            title: "New Housing Units",
            description: "High-quality housing units. Foundations and plumbing currently in progress.",
            images: ["assets/housing.png"],
            status: "Ongoing"
        }
    ];

    function loadProjects() {
        let projects = JSON.parse(localStorage.getItem('prabha_projects_v2'));
        if (!projects || projects.length === 0) {
            localStorage.setItem('prabha_projects_v2', JSON.stringify(defaultProjects));
            projects = defaultProjects;
        }
        renderProjects(projects);
    }

    function renderProjects(projects) {
        projectsContainer.innerHTML = '';
        
        projects.forEach((project) => {
            const projectImages = project.images || [project.image || 'assets/hero.png'];
            const hasMultiple = projectImages.length > 1;
            
            let sliderHtml = '';
            if (hasMultiple) {
                sliderHtml = `
                    <div class="project-img-container" id="slider-${project.id}">
                        <div class="carousel-track">
                            ${projectImages.map(img => `<div class="calendar-slide"><img src="${img}" alt="Project"></div>`).join('')}
                        </div>
                        <button class="slider-btn prev-btn" onclick="changeSlide(${project.id}, -1)"><i class="fas fa-chevron-left"></i></button>
                        <button class="slider-btn next-btn" onclick="changeSlide(${project.id}, 1)"><i class="fas fa-chevron-right"></i></button>
                        <div class="slider-dots">
                            ${projectImages.map((_, i) => `<div class="dot ${i === 0 ? 'active' : ''}" onclick="goToSlide(${project.id}, ${i})"></div>`).join('')}
                        </div>
                    </div>
                `;
            } else {
                sliderHtml = `
                    <div class="project-img-container">
                        <img src="${projectImages[0]}" alt="${project.title}" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                `;
            }

            const projectCard = `
                <div class="project-card">
                    ${sliderHtml}
                    <div class="project-info">
                        <span class="project-tag">${project.status}</span>
                        <h3>${project.title}</h3>
                        <p>${project.description}</p>
                    </div>
                </div>
            `;
            projectsContainer.innerHTML += projectCard;
        });
    }

    // Global Functions for Carousel Control
    window.projectSlides = {}; // Store current slide index for each project

    window.changeSlide = function(projectId, direction) {
        if (!window.projectSlides[projectId]) window.projectSlides[projectId] = 0;
        
        const slider = document.getElementById(`slider-${projectId}`);
        const track = slider.querySelector('.carousel-track');
        const slides = track.querySelectorAll('.calendar-slide');
        const totalSlides = slides.length;

        window.projectSlides[projectId] += direction;
        
        if (window.projectSlides[projectId] >= totalSlides) window.projectSlides[projectId] = 0;
        if (window.projectSlides[projectId] < 0) window.projectSlides[projectId] = totalSlides - 1;

        updateSliderUI(projectId);
    };

    window.goToSlide = function(projectId, index) {
        window.projectSlides[projectId] = index;
        updateSliderUI(projectId);
    };

    function updateSliderUI(projectId) {
        const index = window.projectSlides[projectId] || 0;
        const slider = document.getElementById(`slider-${projectId}`);
        const track = slider.querySelector('.carousel-track');
        const dots = slider.querySelectorAll('.dot');

        track.style.transform = `translateX(-${index * 100}%)`;
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    loadProjects();

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Thank you for reaching out! We will contact you soon.');
            contactForm.reset();
        });
    }

    // --- Scroll Reveal Logic ---
    const revealOptions = {
        threshold: 0.05, // More sensitive for mobile
        rootMargin: "0px 0px -20px 0px"
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, revealOptions);

    // Function to observe elements
    const observeElements = () => {
        const elements = document.querySelectorAll('.scroll-reveal');
        elements.forEach(el => revealObserver.observe(el));
    };

    // Observe static elements
    observeElements();

    // Wrap renderProjects to observe new project cards
    const originalRenderProjects = renderProjects;
    renderProjects = function(projects) {
        originalRenderProjects(projects);
        const cards = projectsContainer.querySelectorAll('.project-card');
        cards.forEach((card, index) => {
            card.classList.add('scroll-reveal');
            // Add a small stagger delay for projects
            card.style.transitionDelay = `${(index % 3) * 0.1}s`;
            revealObserver.observe(card);
        });
    };

    // Re-render once to apply observer to initially loaded projects
    renderProjects(JSON.parse(localStorage.getItem('prabha_projects_v2')) || defaultProjects);

    // Final safety check: if everything is still hidden after 2 seconds, force reveal
    setTimeout(() => {
        document.querySelectorAll('.scroll-reveal').forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    }, 1500);

    // =============================================
    // AWARDS SLIDER
    // =============================================
    (function initAwardsSlider() {
        const track     = document.getElementById('awardsTrack');
        const viewport  = document.getElementById('awardsViewport');
        const prevBtn   = document.getElementById('awardsPrev');
        const nextBtn   = document.getElementById('awardsNext');
        const dotsWrap  = document.getElementById('awardsDots');

        if (!track || !viewport) return;

        const cards      = Array.from(track.querySelectorAll('.award-card'));
        const totalCards = cards.length;
        let currentIndex = 0;
        let autoTimer    = null;

        function getVisibleCount() {
            const w = window.innerWidth;
            if (w <= 768)  return 1;
            if (w <= 1024) return 2;
            return 3;
        }

        function getCardWidth() {
            return cards[0].offsetWidth + 24; // card width + gap
        }

        function maxIndex() {
            return Math.max(0, totalCards - getVisibleCount());
        }

        function buildDots() {
            dotsWrap.innerHTML = '';
            const count = maxIndex() + 1;
            for (let i = 0; i < count; i++) {
                const dot = document.createElement('button');
                dot.className = 'awards-dot' + (i === 0 ? ' active' : '');
                dot.setAttribute('aria-label', `Award ${i + 1}`);
                dot.addEventListener('click', () => { resetAutoScroll(); goTo(i); });
                dotsWrap.appendChild(dot);
            }
        }

        function updateDots() {
            dotsWrap.querySelectorAll('.awards-dot').forEach((d, i) => {
                d.classList.toggle('active', i === currentIndex);
            });
        }

        function goTo(index) {
            currentIndex = Math.min(Math.max(index, 0), maxIndex());
            track.style.transform = `translateX(-${currentIndex * getCardWidth()}px)`;
            prevBtn.disabled = currentIndex === 0;
            nextBtn.disabled = currentIndex >= maxIndex();
            updateDots();
        }

        prevBtn.addEventListener('click', () => { resetAutoScroll(); goTo(currentIndex - 1); });
        nextBtn.addEventListener('click', () => { resetAutoScroll(); goTo(currentIndex + 1); });

        function startAutoScroll() {
            autoTimer = setInterval(() => {
                goTo(currentIndex >= maxIndex() ? 0 : currentIndex + 1);
            }, 3500);
        }
        function resetAutoScroll() {
            clearInterval(autoTimer);
            startAutoScroll();
        }

        // Touch swipe
        let touchStartX = 0;
        viewport.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
        viewport.addEventListener('touchend',   e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40) { resetAutoScroll(); goTo(diff > 0 ? currentIndex + 1 : currentIndex - 1); }
        }, { passive: true });

        // Mouse drag
        let isDragging = false, dragStartX = 0, dragBase = 0;
        viewport.addEventListener('mousedown', e => { isDragging = true; dragStartX = e.clientX; dragBase = currentIndex; });
        window.addEventListener('mouseup', e => {
            if (!isDragging) return;
            isDragging = false;
            const diff = dragStartX - e.clientX;
            if (Math.abs(diff) > 60) { resetAutoScroll(); goTo(diff > 0 ? dragBase + 1 : dragBase - 1); }
        });

        // Pause on hover
        viewport.addEventListener('mouseenter', () => clearInterval(autoTimer));
        viewport.addEventListener('mouseleave', () => startAutoScroll());

        // Rebuild on resize
        window.addEventListener('resize', () => { buildDots(); goTo(Math.min(currentIndex, maxIndex())); });

        // Init
        buildDots();
        goTo(0);
        startAutoScroll();
    })();

    // =============================================
    // DEALER SLIDER
    // =============================================
    (function initDealerSlider() {
        const track      = document.getElementById('dealerTrack');
        const viewport   = document.getElementById('dealerViewport');
        const prevBtn    = document.getElementById('dealerPrev');
        const nextBtn    = document.getElementById('dealerNext');
        const dotsWrap   = document.getElementById('dealerDots');

        if (!track || !viewport) return;

        const cards      = Array.from(track.querySelectorAll('.dealer-card'));
        const totalCards = cards.length;
        let currentIndex = 0;
        let autoTimer    = null;

        // --- How many cards visible based on viewport width ---
        function getVisibleCount() {
            const w = window.innerWidth;
            if (w <= 768)  return 1;
            if (w <= 1024) return 2;
            return 4;
        }

        // --- Card width including gap ---
        function getCardWidth() {
            const gap = 24; // matches CSS gap: 24px
            return cards[0].offsetWidth + gap;
        }

        // --- Max index we can scroll to ---
        function maxIndex() {
            return Math.max(0, totalCards - getVisibleCount());
        }

        // --- Build dot buttons ---
        function buildDots() {
            dotsWrap.innerHTML = '';
            const count = maxIndex() + 1;
            for (let i = 0; i < count; i++) {
                const dot = document.createElement('button');
                dot.className = 'dealer-dot' + (i === 0 ? ' active' : '');
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => goTo(i));
                dotsWrap.appendChild(dot);
            }
        }

        // --- Update dots highlight ---
        function updateDots() {
            dotsWrap.querySelectorAll('.dealer-dot').forEach((d, i) => {
                d.classList.toggle('active', i === currentIndex);
            });
        }

        // --- Move to index ---
        function goTo(index) {
            currentIndex = Math.min(Math.max(index, 0), maxIndex());
            track.style.transform = `translateX(-${currentIndex * getCardWidth()}px)`;
            prevBtn.disabled = currentIndex === 0;
            nextBtn.disabled = currentIndex >= maxIndex();
            updateDots();
        }

        // --- Button listeners ---
        prevBtn.addEventListener('click', () => {
            resetAutoScroll();
            goTo(currentIndex - 1);
        });

        nextBtn.addEventListener('click', () => {
            resetAutoScroll();
            goTo(currentIndex + 1);
        });

        // --- Auto-scroll ---
        function startAutoScroll() {
            autoTimer = setInterval(() => {
                const next = currentIndex >= maxIndex() ? 0 : currentIndex + 1;
                goTo(next);
            }, 3000);
        }

        function resetAutoScroll() {
            clearInterval(autoTimer);
            startAutoScroll();
        }

        // --- Touch / swipe support ---
        let touchStartX = 0;
        let touchEndX   = 0;

        viewport.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });

        viewport.addEventListener('touchend', e => {
            touchEndX = e.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 40) {      // min swipe distance
                resetAutoScroll();
                goTo(diff > 0 ? currentIndex + 1 : currentIndex - 1);
            }
        }, { passive: true });

        // --- Mouse drag support ---
        let isDragging = false;
        let dragStartX = 0;
        let dragStartIndex = 0;

        viewport.addEventListener('mousedown', e => {
            isDragging  = true;
            dragStartX  = e.clientX;
            dragStartIndex = currentIndex;
        });

        window.addEventListener('mouseup', e => {
            if (!isDragging) return;
            isDragging = false;
            const diff = dragStartX - e.clientX;
            if (Math.abs(diff) > 60) {
                resetAutoScroll();
                goTo(diff > 0 ? dragStartIndex + 1 : dragStartIndex - 1);
            }
        });

        // --- Rebuild on resize ---
        window.addEventListener('resize', () => {
            buildDots();
            goTo(Math.min(currentIndex, maxIndex()));
        });

        // --- Pause on hover ---
        viewport.addEventListener('mouseenter', () => clearInterval(autoTimer));
        viewport.addEventListener('mouseleave', () => startAutoScroll());

        // --- Init ---
        buildDots();
        goTo(0);
        startAutoScroll();
    })();

    // =============================================
    // GALLERY — FILTERS & LIGHTBOX
    // =============================================
    (function initGallery() {
        const filterBtns  = document.querySelectorAll('.gallery-filter-btn');
        const items       = document.querySelectorAll('.gallery-item');
        const lightbox    = document.getElementById('galleryLightbox');
        const lbImg       = document.getElementById('lightboxImg');
        const lbTitle     = document.getElementById('lightboxTitle');
        const lbCounter   = document.getElementById('lightboxCounter');
        const lbClose     = document.getElementById('lightboxClose');
        const lbPrev      = document.getElementById('lightboxPrev');
        const lbNext      = document.getElementById('lightboxNext');
        const lbBackdrop  = document.getElementById('lightboxBackdrop');

        if (!lightbox) return;

        // Visible items based on active filter
        let visibleItems = Array.from(items);
        let currentLbIndex = 0;

        // ---- FILTERS ----
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Active state
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.dataset.filter;

                items.forEach(item => {
                    const cat = item.dataset.category;
                    const show = filter === 'all' || cat === filter;
                    if (show) {
                        item.classList.remove('hidden');
                        // Re-trigger fade
                        item.style.animationDelay = '0s';
                    } else {
                        item.classList.add('hidden');
                    }
                });

                // Update visible list for lightbox
                visibleItems = Array.from(items).filter(i => !i.classList.contains('hidden'));
            });
        });

        // ---- LIGHTBOX OPEN ----
        items.forEach((item, idx) => {
            item.addEventListener('click', () => {
                if (item.classList.contains('hidden')) return;
                visibleItems = Array.from(items).filter(i => !i.classList.contains('hidden'));
                currentLbIndex = visibleItems.indexOf(item);
                openLightbox(currentLbIndex);
            });
        });

        function openLightbox(index) {
            currentLbIndex = index;
            const item     = visibleItems[index];
            const src      = item.dataset.src;
            const title    = item.dataset.title || '';

            lbImg.style.opacity = '0';
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';

            lbImg.src = src;
            lbImg.onload = () => { lbImg.style.opacity = '1'; };
            lbTitle.textContent = title;
            lbCounter.textContent = `${index + 1} / ${visibleItems.length}`;

            lbPrev.style.opacity = visibleItems.length <= 1 ? '0.3' : '1';
            lbNext.style.opacity = visibleItems.length <= 1 ? '0.3' : '1';
        }

        function closeLightbox() {
            lightbox.classList.remove('open');
            document.body.style.overflow = '';
            lbImg.src = '';
        }

        function prevImage() {
            currentLbIndex = (currentLbIndex - 1 + visibleItems.length) % visibleItems.length;
            openLightbox(currentLbIndex);
        }

        function nextImage() {
            currentLbIndex = (currentLbIndex + 1) % visibleItems.length;
            openLightbox(currentLbIndex);
        }

        // ---- LIGHTBOX CONTROLS ----
        lbClose.addEventListener('click', closeLightbox);
        lbBackdrop.addEventListener('click', closeLightbox);
        lbPrev.addEventListener('click', prevImage);
        lbNext.addEventListener('click', nextImage);

        // ---- KEYBOARD ----
        document.addEventListener('keydown', e => {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape')      closeLightbox();
            if (e.key === 'ArrowLeft')   prevImage();
            if (e.key === 'ArrowRight')  nextImage();
        });

        // ---- SWIPE (touch) ----
        let lbTouchStartX = 0;
        lightbox.addEventListener('touchstart', e => {
            lbTouchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        lightbox.addEventListener('touchend', e => {
            const diff = lbTouchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                diff > 0 ? nextImage() : prevImage();
            }
        }, { passive: true });

    })();

    // =============================================
    // PROMOTIONAL VIDEO LOGIC
    // =============================================
    const promoVideo = document.getElementById('promoVideo');
    const playBtn = document.getElementById('playBtn');
    const videoOverlay = document.getElementById('videoOverlay');

    if (promoVideo && playBtn && videoOverlay) {
        playBtn.addEventListener('click', () => {
            promoVideo.setAttribute('controls', 'controls');
            promoVideo.play();
            videoOverlay.classList.add('hidden');
        });

        // Intersection Observer to pause video when out of viewport
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting && !promoVideo.paused) {
                    promoVideo.pause();
                }
            });
        }, {
            threshold: 0.3
        });

        videoObserver.observe(promoVideo);
    }

});
