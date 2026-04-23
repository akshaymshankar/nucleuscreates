/* ===== Nucleus Creative Studio — Landing Page JS ===== */

// Initialize Lenis for butter smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

document.addEventListener('DOMContentLoaded', () => {
    /* ---------- Loading Screen ---------- */
    const loadingScreen = document.getElementById('loading-screen');
    // Keep loading screen for 2.5s for creative logo display
    setTimeout(() => {
        loadingScreen.classList.add('fade-out');
        // Trigger reveal animations manually for initially visible elements
        setTimeout(() => {
            document.querySelectorAll('.reveal').forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    el.classList.add('revealed');
                }
            });
        }, 300);
    }, 2500);

    /* ---------- Custom Cursor ---------- */
    const cursor = document.getElementById('custom-cursor');
    const dot = document.getElementById('cursor-dot');
    const rings = document.getElementById('cursor-rings');
    
    // Mouse move logic
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        
        // Instant dot movement
        dot.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        
        // CSS transition provides the smooth fluid feel for rings
        rings.style.transform = `translate(${x}px, ${y}px)`;
    });

    // Hover state for interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, select, textarea');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });


    /* ---------- Navbar scroll ---------- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    });

    /* ---------- Mobile menu toggle ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const navLinks  = document.getElementById('nav-links');
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        const spans = navToggle.querySelectorAll('span');
        if (navLinks.classList.contains('open')) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity   = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans[0].style.transform = '';
            spans[1].style.opacity   = '';
            spans[2].style.transform = '';
        }
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        });
    });

    /* ---------- Smooth scroll for anchor links ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ---------- Count-up animation ---------- */
    const counters = document.querySelectorAll('.hero-stat-number');
    let counterDone = false;

    function animateCounters() {
        if (counterDone) return;
        counterDone = true;
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-count');
            const duration = 2000;
            const start = performance.now();
            function update(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
                counter.textContent = Math.round(eased * target);
                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        });
    }

    // Trigger counters when hero is visible
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) animateCounters(); });
    }, { threshold: 0.3 });
    heroObserver.observe(document.getElementById('hero'));

    /* ---------- Scroll reveal ---------- */
    const revealElements = document.querySelectorAll(
        '.hero-headline, .hero-sub, .hero-actions, .hero-stats, .hero-visual, .hero-badge, ' +
        '.proof-card, .comparison-side, .comparison-list li, .pricing-card, .apply-info, .apply-form-wrapper, .section-header, .section-tag'
    );
    revealElements.forEach(el => el.classList.add('reveal'));

    // Stagger cards and list items
    document.querySelectorAll('.proof-card, .pricing-card').forEach((el, i) => {
        el.style.transitionDelay = `${(i % 3) * 0.1}s`;
    });
    document.querySelectorAll('.comparison-list li').forEach((el, i) => {
        el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            // Re-trigger both ways to act like a fast-paced video edit
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
            } else {
                e.target.classList.remove('revealed');
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
    revealElements.forEach(el => revealObserver.observe(el));

    /* ---------- Form handling ---------- */
    const form           = document.getElementById('apply-form');
    const rejectionModal = document.getElementById('rejection-modal');
    const successModal   = document.getElementById('success-modal');
    const modalClose     = document.getElementById('modal-close');
    const successClose   = document.getElementById('success-close');

    function closeAllModals() {
        rejectionModal.classList.remove('active');
        successModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    modalClose.addEventListener('click', closeAllModals);
    successClose.addEventListener('click', closeAllModals);
    [rejectionModal, successModal].forEach(m => {
        m.addEventListener('click', (e) => { if (e.target === m) closeAllModals(); });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Basic validation
        const requiredFields = form.querySelectorAll('[required]');
        let valid = true;
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                valid = false;
                field.style.borderColor = 'var(--danger)';
                field.addEventListener('input', () => { field.style.borderColor = ''; }, { once: true });
                field.addEventListener('change', () => { field.style.borderColor = ''; }, { once: true });
            }
        });
        if (!valid) return;

        // Conditional logic: reject under ₹10k budgets
        const budget = document.getElementById('form-budget').value;
        if (budget === 'under-10k') {
            document.body.style.overflow = 'hidden';
            rejectionModal.classList.add('active');
            return;
        }

        // Success
        document.body.style.overflow = 'hidden';
        successModal.classList.add('active');
        form.reset();
    });

    /* ---------- Magnetic hover on CTA buttons (desktop) ---------- */
    if (window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    /* ---------- Parallax glow orbs ---------- */
    const glows = document.querySelectorAll('.hero-glow');
    window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        glows.forEach((g, i) => {
            const factor = (i + 1) * 15;
            g.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
        });
    });
});
