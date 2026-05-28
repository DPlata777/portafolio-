(function () {

    const EMAILJS_PUBLIC_KEY  = "TU_PUBLIC_KEY";
    const EMAILJS_SERVICE_ID  = "TU_SERVICE_ID";
    const EMAILJS_TEMPLATE_ID = "TU_TEMPLATE_ID";

    document.addEventListener('DOMContentLoaded', () => {

        gsap.registerPlugin(ScrollTrigger);

        const menuToggle = document.getElementById('menuToggle');
        const navMenu    = document.getElementById('navMenu');

        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', () => {
                menuToggle.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            navMenu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    menuToggle.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });

            window.addEventListener('resize', () => {
                if (window.innerWidth > 900) {
                    menuToggle.classList.remove('active');
                    navMenu.classList.remove('active');
                }
            });
        }

        const header = document.querySelector('.header');
        if (header) {
            const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 60);
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }

        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href === '#') return;
                const target = document.querySelector(href);
                if (!target) return;
                e.preventDefault();

                const isMobile = window.innerWidth <= 900;

                if (isMobile) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    return;
                }

                const sections = Array.from(document.querySelectorAll('.snap-section'));
                const idx = sections.indexOf(target);
                if (idx === -1) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    return;
                }

                goToSection(idx);
            });
        });

        const isMobile = () => window.innerWidth <= 900;

        const sections = Array.from(document.querySelectorAll('.snap-section'));
        let current    = 0;
        let animating  = false;

        const dots = document.querySelectorAll('.snap-dot');

        function updateDots(idx) {
            dots.forEach((d, i) => d.classList.toggle('active', i === idx));
        }

        function goToSection(idx) {
            if (idx < 0 || idx >= sections.length || animating) return;
            animating = true;

            const from = sections[current];
            const to   = sections[idx];
            const dir  = idx > current ? 1 : -1;

            gsap.set(to, { yPercent: dir * 100, autoAlpha: 1 });

            const tl = gsap.timeline({
                onComplete: () => {
                    current   = idx;
                    animating = false;
                    triggerSectionAnimations(idx);
                    updateDots(idx);
                }
            });

            tl.to(from, { yPercent: dir * -100, duration: 0.65, ease: 'power2.inOut' }, 0)
              .to(to,   { yPercent: 0,           duration: 0.65, ease: 'power2.inOut' }, 0);
        }

        function setupSnap() {
            if (isMobile()) return;

            sections.forEach((s, i) => {
                gsap.set(s, {
                    position: 'fixed',
                    top: 0, left: 0,
                    width: '100%',
                    height: '100%',
                    overflowY: 'auto',
                    autoAlpha: i === 0 ? 1 : 0,
                    yPercent: i === 0 ? 0 : 100,
                    zIndex: 1
                });
            });

            document.body.style.overflow = 'hidden';
            document.body.style.height   = '100vh';

            let wheelDelta = 0;
            let wheelTimer = null;

            window.addEventListener('wheel', (e) => {
                if (animating) return;

                const sec = sections[current];
                const scrollable = sec.scrollHeight > sec.clientHeight;
                const atTop    = sec.scrollTop <= 0;
                const atBottom = sec.scrollTop + sec.clientHeight >= sec.scrollHeight - 2;

                if (scrollable) {
                    if (e.deltaY > 0 && !atBottom) return;
                    if (e.deltaY < 0 && !atTop) return;
                }

                e.preventDefault();

                wheelDelta += e.deltaY;
                clearTimeout(wheelTimer);
                wheelTimer = setTimeout(() => { wheelDelta = 0; }, 200);

                if (Math.abs(wheelDelta) < 50) return;

                if (wheelDelta > 0) {
                    goToSection(current + 1);
                } else {
                    goToSection(current - 1);
                }
                wheelDelta = 0;
            }, { passive: false });

            let touchStartY = 0;
            window.addEventListener('touchstart', (e) => {
                touchStartY = e.touches[0].clientY;
            }, { passive: true });

            window.addEventListener('touchend', (e) => {
                if (animating) return;
                const diff = touchStartY - e.changedTouches[0].clientY;
                if (Math.abs(diff) < 40) return;
                goToSection(diff > 0 ? current + 1 : current - 1);
            }, { passive: true });

            dots.forEach(dot => {
                dot.addEventListener('click', () => {
                    goToSection(parseInt(dot.dataset.index));
                });
            });
        }


        const sectionAnimations = {
            0: () => {
                gsap.fromTo('.hero-tag',
                    { opacity: 0, y: -16 },
                    { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: 0.05 }
                );
                gsap.fromTo('.hero-text h1',
                    { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
                    { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 0.75, ease: 'power3.out', delay: 0.1 }
                );
                gsap.fromTo('.hero-text p',
                    { opacity: 0, y: 22 },
                    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.55 }
                );
                gsap.fromTo('.hero-buttons .btn, .hero-buttons a',
                    { opacity: 0, y: 20, scale: 0.96 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)', stagger: 0.12, delay: 0.75 }
                );
                gsap.fromTo('.hero-img-frame',
                    { opacity: 0, x: 50 },
                    { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out', delay: 0.25 }
                );
                gsap.fromTo('.hero-stat',
                    { opacity: 0, scale: 0.7, y: 20 },
                    { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(2)', delay: 1.0 }
                );
            },
            1: () => {
                gsap.fromTo('.nosotros-text',
                    { opacity: 0, x: -60 },
                    { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', delay: 0.2 }
                );
                gsap.fromTo('.valor-item',
                    { opacity: 0, x: -30 },
                    { opacity: 1, x: 0, duration: 0.7, ease: 'power2.out', stagger: 0.12, delay: 0.35 }
                );
                gsap.fromTo('.stat-card',
                    { opacity: 0, scale: 0.88, y: 30 },
                    { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'back.out(1.6)', stagger: 0.1, delay: 0.25 }
                );
                document.querySelectorAll('.stat-num').forEach(el => {
                    const raw    = el.textContent.trim();
                    const prefix = raw.match(/^[^0-9]*/)[0];
                    const num    = parseFloat(raw.replace(/[^0-9]/g, ''));
                    const obj    = { val: 0 };
                    gsap.to(obj, {
                        val: num, duration: 1.6, ease: 'power2.out', delay: 0.3,
                        onUpdate: () => { el.textContent = prefix + Math.round(obj.val); }
                    });
                });
            },
            2: () => {
                gsap.fromTo('.servicios .section-header',
                    { opacity: 0, y: 40 },
                    { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.1 }
                );
                const origins = [
                    { x: -70, y: 30, rotation: -4 },
                    { x: 0,   y: 80, rotation:  0 },
                    { x: 70,  y: 30, rotation:  4 }
                ];
                document.querySelectorAll('.servicio-card').forEach((card, i) => {
                    const o = origins[i % 3];
                    gsap.fromTo(card,
                        { opacity: 0, x: o.x, y: o.y, rotation: o.rotation },
                        { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.95, ease: 'power3.out', delay: 0.2 + i * 0.12 }
                    );
                });
            },
            3: () => {
                gsap.fromTo('.clientes .section-header',
                    { opacity: 0, y: 35 },
                    { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.1 }
                );
                gsap.fromTo('.cliente-item',
                    { opacity: 0, y: 30, scale: 0.88 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'back.out(1.5)', stagger: 0.08, delay: 0.25 }
                );
                gsap.fromTo('.testimonio-card',
                    { opacity: 0, y: 40, scale: 0.95 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)', stagger: 0.12, delay: 0.4 }
                );
            },
            4: () => {
                gsap.fromTo('.contacto-left',
                    { opacity: 0, x: -50 },
                    { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', delay: 0.15 }
                );
                gsap.fromTo('.contacto-right',
                    { opacity: 0, x: 50 },
                    { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', delay: 0.15 }
                );
            }
        };

        const animated = new Set();

        function triggerSectionAnimations(idx) {
            if (animated.has(idx)) return;
            animated.add(idx);
            if (sectionAnimations[idx]) sectionAnimations[idx]();
        }

        window.addEventListener('load', () => {
            const hero = document.querySelector('.hero');
            if (hero) hero.classList.add('show');

            if (!isMobile()) {
                setupSnap();
            }

            triggerSectionAnimations(0);

            const heroImg = document.querySelector('.hero-img');
            if (heroImg) {
                document.addEventListener('mousemove', (e) => {
                    const xPct = (e.clientX / window.innerWidth - 0.5) * 10;
                    const yPct = (e.clientY / window.innerHeight - 0.5) * 6;
                    gsap.to(heroImg, { x: xPct, y: yPct, duration: 1.2, ease: 'power1.out' });
                });
            }
        });

        window.addEventListener('resize', () => {
            if (isMobile()) {
                sections.forEach(s => {
                    gsap.set(s, { clearProps: 'all' });
                });
                document.body.style.overflow = '';
                document.body.style.height   = '';
            }
        });

        const form      = document.getElementById('contactForm');
        const statusBox = document.getElementById('formStatus');
        const submitBtn = document.getElementById('submitBtn');

        if (form) {
            emailjs.init(EMAILJS_PUBLIC_KEY);

            form.addEventListener('submit', async (e) => {
                e.preventDefault();

                const btnText    = submitBtn.querySelector('.btn-text');
                const btnLoading = submitBtn.querySelector('.btn-loading');

                submitBtn.disabled       = true;
                btnText.style.display    = 'none';
                btnLoading.style.display = 'inline';
                statusBox.className      = 'form-status';
                statusBox.style.display  = 'none';

                const params = {
                    from_name : form.nombre.value.trim(),
                    from_email: form.email.value.trim(),
                    phone     : form.telefono.value.trim() || 'No indicado',
                    message   : form.mensaje.value.trim(),
                };

                try {
                    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params);
                    statusBox.textContent = '✅ Mensaje enviado. ¡Nos pondremos en contacto pronto!';
                    statusBox.className   = 'form-status success';
                    form.reset();
                } catch (err) {
                    console.error('EmailJS error:', err);
                    statusBox.textContent = '❌ Hubo un error al enviar. Intenta de nuevo o escríbenos a socmicol@gmail.com';
                    statusBox.className   = 'form-status error';
                } finally {
                    submitBtn.disabled       = false;
                    btnText.style.display    = 'inline';
                    btnLoading.style.display = 'none';
                }
            });
        }

    });

})();
