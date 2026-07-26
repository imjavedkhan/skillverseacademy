document.addEventListener('DOMContentLoaded', () => {
    // 10. Performance & Initialization
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Golden Particle Canvas Animation (Hero Background)
    const initParticles = () => {
        if (prefersReducedMotion) return; // Skip if reduced motion preferred

        const canvas = document.getElementById('hero-particles');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        let width, height;
        let particles = [];
        let numParticles = window.innerWidth < 768 ? 40 : 80;
        let animationFrameId;

        const resizeCanvas = () => {
            const heroSection = document.getElementById('hero');
            if (!heroSection) return;
            width = heroSection.offsetWidth;
            height = heroSection.offsetHeight;
            canvas.width = width;
            canvas.height = height;
        };

        const createParticles = () => {
            particles = [];
            for (let i = 0; i < numParticles; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 1,
                    vy: (Math.random() - 0.5) * 1,
                    radius: Math.random() * 2 + 1, // 1-3px
                    baseOpacity: Math.random() * 0.5 + 0.3, // 0.3-0.8
                    pulse: i % 5 === 0,
                    angle: Math.random() * Math.PI * 2,
                    speed: Math.random() * 0.05 + 0.02
                });
            }
        };

        const drawParticles = () => {
            ctx.clearRect(0, 0, width, height);
            
            // Update & Draw
            for (let i = 0; i < numParticles; i++) {
                let p = particles[i];
                
                // Move
                p.x += p.vx;
                p.y += p.vy;
                
                // Bounce off edges
                if (p.x < 0 || p.x > width) p.vx = -p.vx;
                if (p.y < 0 || p.y > height) p.vy = -p.vy;
                
                // Pulse opacity
                let currentOpacity = p.baseOpacity;
                if (p.pulse) {
                    p.angle += p.speed;
                    currentOpacity = p.baseOpacity + Math.sin(p.angle) * 0.2;
                }
                
                // Draw circle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 168, 83, ${Math.max(0, Math.min(1, currentOpacity))})`; // #D4A853 in RGB is 212, 168, 83
                ctx.fill();
                
                // Draw connections
                for (let j = i + 1; j < numParticles; j++) {
                    let p2 = particles[j];
                    let dx = p.x - p2.x;
                    let dy = p.y - p2.y;
                    let dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < 120) {
                        const lineOpacity = (1 - dist / 120) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(212, 168, 83, ${lineOpacity})`;
                        ctx.stroke();
                    }
                }
            }
            
            animationFrameId = requestAnimationFrame(drawParticles);
        };

        resizeCanvas();
        createParticles();

        // Performance: only run when hero is in viewport
        const heroSection = document.getElementById('hero');
        if (heroSection) {
            const heroObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (!animationFrameId) drawParticles();
                    } else {
                        if (animationFrameId) {
                            cancelAnimationFrame(animationFrameId);
                            animationFrameId = null;
                        }
                    }
                });
            }, { threshold: 0 });
            
            heroObserver.observe(heroSection);
        }

        // Debounce resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                numParticles = window.innerWidth < 768 ? 40 : 80;
                resizeCanvas();
                createParticles();
            }, 150);
        });
    };
    initParticles();

    // 2. Intersection Observer for Scroll-Triggered Animations
    const initScrollAnimations = () => {
        const animatedElements = document.querySelectorAll('.animate-on-scroll');
        
        if (prefersReducedMotion) {
            animatedElements.forEach(el => {
                el.classList.add('visible');
                el.style.transition = 'opacity 0.5s ease-in-out';
                el.style.transform = 'none'; // simple opacity transitions
            });
            return;
        }

        const scrollObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Handle staggered delay for services grid before adding visible
                    if (entry.target.classList.contains('service-card') && entry.target.closest('.services-grid')) {
                        const cards = Array.from(entry.target.closest('.services-grid').querySelectorAll('.service-card'));
                        const index = cards.indexOf(entry.target);
                        entry.target.style.transitionDelay = `${index * 100}ms`;
                    }
                    
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

        animatedElements.forEach(el => scrollObserver.observe(el));
    };
    initScrollAnimations();

    // 3. Animated Stats Counter
    const initStatsCounter = () => {
        const statsGrid = document.querySelector('.stats-grid');
        if (!statsGrid) return;
        
        const statNumbers = document.querySelectorAll('.stat-number');
        let triggered = false;

        const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

        const animateCounter = (el) => {
            const target = parseInt(el.getAttribute('data-target'), 10);
            if (isNaN(target)) return;
            
            const duration = 2000;
            let startTime = null;

            const step = (currentTime) => {
                if (!startTime) startTime = currentTime;
                const progress = Math.min((currentTime - startTime) / duration, 1);
                
                const currentVal = Math.floor(easeOutCubic(progress) * target);
                el.textContent = currentVal;
                
                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = target;
                }
            };
            
            requestAnimationFrame(step);
        };

        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !triggered) {
                    triggered = true;
                    statNumbers.forEach(num => animateCounter(num));
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        statsObserver.observe(statsGrid);
    };
    initStatsCounter();

    // 4. Testimonial Carousel
    const initCarousel = () => {
        const carousel = document.getElementById('testimonial-carousel');
        if (!carousel) return;

        const slides = document.querySelectorAll('.testimonial-slide');
        const dots = document.querySelectorAll('.carousel-dot');
        const prevBtn = document.getElementById('carousel-prev');
        const nextBtn = document.getElementById('carousel-next');
        
        if (slides.length === 0) return;
        
        let currentIndex = 0;
        const totalSlides = slides.length;
        let autoRotateInterval;

        const updateSlide = (newIndex, direction) => {
            // Remove active from current
            slides[currentIndex].classList.remove('active');
            dots[currentIndex].classList.remove('active');
            
            // Set exit position
            if (direction === 'next') {
                slides[currentIndex].style.transform = 'translateX(-40px)';
                slides[currentIndex].style.opacity = '0';
            } else if (direction === 'prev') {
                slides[currentIndex].style.transform = 'translateX(40px)';
                slides[currentIndex].style.opacity = '0';
            } else {
                slides[currentIndex].style.opacity = '0';
            }

            // Update index
            currentIndex = newIndex;
            
            // Prepare enter position before activating
            if (direction === 'next') {
                slides[currentIndex].style.transform = 'translateX(40px)';
            } else if (direction === 'prev') {
                slides[currentIndex].style.transform = 'translateX(-40px)';
            }
            
            // Force reflow
            void slides[currentIndex].offsetWidth;
            
            // Add active to new
            slides[currentIndex].classList.add('active');
            slides[currentIndex].style.transform = 'translateX(0)';
            slides[currentIndex].style.opacity = '1';
            dots[currentIndex].classList.add('active');
        };

        const nextSlide = () => updateSlide((currentIndex + 1) % totalSlides, 'next');
        const prevSlide = () => updateSlide((currentIndex - 1 + totalSlides) % totalSlides, 'prev');

        const startAutoRotate = () => {
            if (prefersReducedMotion) return;
            stopAutoRotate();
            autoRotateInterval = setInterval(nextSlide, 5000);
        };
        const stopAutoRotate = () => clearInterval(autoRotateInterval);

        // Initial positions for non-active slides
        slides.forEach((slide, idx) => {
            if (idx !== currentIndex) {
                slide.style.opacity = '0';
                slide.style.transform = 'translateX(40px)';
            }
        });

        // Event listeners
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                stopAutoRotate();
                startAutoRotate();
            });
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                stopAutoRotate();
                startAutoRotate();
            });
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                if (idx === currentIndex) return;
                const direction = idx > currentIndex ? 'next' : 'prev';
                dots.forEach(d => d.setAttribute('aria-selected', 'false'));
                dot.setAttribute('aria-selected', 'true');
                updateSlide(idx, direction);
                stopAutoRotate();
                startAutoRotate();
            });
        });

        carousel.addEventListener('mouseenter', stopAutoRotate);
        carousel.addEventListener('mouseleave', startAutoRotate);

        startAutoRotate();
    };
    initCarousel();

    // 5. Sticky Navbar Show/Hide
    const initStickyNav = () => {
        const heroSection = document.getElementById('hero');
        const stickyNav = document.getElementById('sticky-nav');
        if (!heroSection || !stickyNav) return;

        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    stickyNav.classList.add('visible');
                } else {
                    stickyNav.classList.remove('visible');
                }
            });
        }, { threshold: 0 });

        navObserver.observe(heroSection);

        // Active section highlighting
        const sections = ['solutions', 'experience', 'testimonials', 'contact']
            .map(id => document.getElementById(id))
            .filter(Boolean);
        const navLinks = document.querySelectorAll('.nav-link');

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${entry.target.id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.3 });

        sections.forEach(sec => sectionObserver.observe(sec));
    };
    initStickyNav();

    // 6. Smooth Scroll for Anchor Links & 7. Mobile Hamburger Menu (close on click)
    const initSmoothScrollAndMenu = () => {
        const hamburgerBtn = document.getElementById('hamburger-btn');
        const navMenu = document.getElementById('nav-menu');
        
        // 7. Mobile Hamburger Menu Toggle
        if (hamburgerBtn && navMenu) {
            hamburgerBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isActive = hamburgerBtn.classList.contains('active');
                hamburgerBtn.classList.toggle('active');
                navMenu.classList.toggle('active');
                hamburgerBtn.setAttribute('aria-expanded', !isActive);
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                    hamburgerBtn.classList.remove('active');
                    navMenu.classList.remove('active');
                    hamburgerBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }

        // 6. Smooth Scroll
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        anchorLinks.forEach(link => {
            link.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    
                    const stickyNav = document.getElementById('sticky-nav');
                    const isNavVisible = stickyNav && stickyNav.classList.contains('visible');
                    const navHeight = isNavVisible ? stickyNav.offsetHeight : 0;
                    const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Close mobile menu if open
                    if (navMenu && navMenu.classList.contains('active')) {
                        hamburgerBtn.classList.remove('active');
                        navMenu.classList.remove('active');
                        hamburgerBtn.setAttribute('aria-expanded', 'false');
                    }
                }
            });
        });
    };
    initSmoothScrollAndMenu();

    // 8. Contact Form Validation
    const initContactForm = () => {
        const form = document.getElementById('contact-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('contact-name');
            const contactInput = document.getElementById('contact-email');
            const messageInput = document.getElementById('contact-message');
            
            let isValid = true;
            let firstInvalid = null;

            const validateField = (input) => {
                if (!input.value.trim()) {
                    input.classList.add('error');
                    if (!firstInvalid) firstInvalid = input;
                    isValid = false;
                } else {
                    input.classList.remove('error');
                }
            };

            validateField(nameInput);
            validateField(contactInput);
            validateField(messageInput);

            if (isValid) {
                // Success
                const successMsg = document.createElement('div');
                successMsg.className = 'form-success-msg';
                successMsg.textContent = "Thank you! We'll get back to you soon.";
                
                form.parentNode.insertBefore(successMsg, form.nextSibling);
                form.style.display = 'none';
            } else if (firstInvalid) {
                firstInvalid.focus();
            }
        });

        // Remove error on focus
        form.querySelectorAll('.form-input').forEach(input => {
            input.addEventListener('focus', function() {
                this.classList.remove('error');
            });
        });
    };
    initContactForm();

    // 9. Email Signup (Learn Teaser)
    const initTeaserForm = () => {
        const form = document.getElementById('teaser-form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const emailInput = document.getElementById('teaser-email');
            const emailValue = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (emailRegex.test(emailValue)) {
                // Success
                const successMsg = document.createElement('div');
                successMsg.className = 'teaser-success-msg';
                successMsg.textContent = "Thank you! We'll notify you when we launch.";
                
                form.parentNode.replaceChild(successMsg, form);
            } else {
                // Invalid
                emailInput.classList.add('error');
            }
        });

        const emailInput = document.getElementById('teaser-email');
        if (emailInput) {
            emailInput.addEventListener('focus', function() {
                this.classList.remove('error');
            });
        }
    };
    initTeaserForm();
});
