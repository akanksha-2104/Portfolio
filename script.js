/* ═══════════════════════════════════════════
   PORTFOLIO SCRIPT — Akanksha Kawale
═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    // ── AOS ──────────────────────────────────
    AOS.init({ duration: 800, once: true, offset: 80, easing: 'ease-out-cubic' });

    // ── TYPED.JS ─────────────────────────────
    new Typed('.typing-text', {
        strings: ['scalable backends.', 'REST APIs.', 'Spring Boot apps.', 'full-stack systems.', 'clean Java code.'],
        typeSpeed: 70, backSpeed: 40, loop: true, backDelay: 1800, smartBackspace: true
    });

    // ── CURSOR GLOW ──────────────────────────
    const glow = document.getElementById('cursorGlow');
    if (glow) document.addEventListener('mousemove', e => {
        glow.style.left = e.clientX + 'px';
        glow.style.top  = e.clientY + 'px';
    });

    // ── THEME TOGGLE ─────────────────────────
    const html      = document.documentElement;
    const themeBtn  = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    applyTheme(localStorage.getItem('portfolio-theme') || 'dark');

    themeBtn.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('portfolio-theme', next);
    });

    function applyTheme(t) {
        html.setAttribute('data-theme', t);
        if (themeIcon) themeIcon.className = t === 'dark' ? 'ri-sun-line' : 'ri-moon-fill';
        if (themeBtn)  themeBtn.title = t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }

    // ── STICKY NAVBAR ────────────────────────
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // ── HAMBURGER ────────────────────────────
    const hamburger = document.getElementById('hamburger');
    const navLinks  = document.getElementById('navLinks');
    hamburger.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        hamburger.querySelector('i').className = open ? 'ri-close-line' : 'ri-menu-3-line';
    });
    document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.querySelector('i').className = 'ri-menu-3-line';
    }));

    // ── SCROLL SPY ───────────────────────────
    const spy = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) {
            const id = e.target.id;
            document.querySelectorAll('.nav-links a').forEach(a =>
                a.classList.toggle('active', a.getAttribute('href') === '#' + id));
        }
    }), { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('section[id]').forEach(s => spy.observe(s));

    // ── CODE CARD TILT ───────────────────────
    const card = document.getElementById('codeCard');
    if (card) {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const rx = ((e.clientY - r.top)  / r.height - 0.5) * -10;
            const ry = ((e.clientX - r.left) / r.width  - 0.5) *  10;
            card.style.transition = 'transform 0.1s ease';
            card.style.transform  = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s ease';
            card.style.transform  = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
        });
    }

    // ── WIRE PROJECT DETAIL BUTTONS ──────────
    const btnMap = {
        'ff-details-btn':       'freelanceflow',
        'vl-details-btn':       'vaultlock',
        'tomato-details-btn':   'tomato',
        'food-details-btn':     'foodquality',
        'analytics-details-btn':'analytics'
    };
    Object.entries(btnMap).forEach(([id, key]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => openProjectModal(key));
    });

    // ── MODAL CLOSE ──────────────────────────
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeProjectModal();
    });
    const pm = document.getElementById('project-modal');
    if (pm) pm.addEventListener('click', e => { if (e.target === pm) closeProjectModal(); });
    const xBtn = document.getElementById('modal-close-x');
    if (xBtn) xBtn.addEventListener('click', closeProjectModal);

    // ── SLIDESHOW INIT ───────────────────────
    initAllSlideshows();
});


/* ═══════════════════════════════════════════
   SLIDESHOW ENGINE
   Each .ss-wrapper has id="ss-<key>"
   Controlled by .ss-prev/.ss-next[data-target]
   and .ss-dot[data-target][data-index]
═══════════════════════════════════════════ */
const slideshowState = {};  // key → { current, total, autoTimer }

function initAllSlideshows() {
    document.querySelectorAll('.ss-wrapper').forEach(wrapper => {
        const key    = wrapper.id;
        const slides = wrapper.querySelectorAll('.ss-slide');
        const dots   = wrapper.querySelectorAll('.ss-dot');
        const labels = wrapper.querySelectorAll('.ss-label');
        const total  = slides.length;
        if (!total) return;

        slideshowState[key] = { current: 0, total };

        // Prev / Next buttons
        wrapper.querySelector('.ss-prev').addEventListener('click', () => ssGo(key, -1));
        wrapper.querySelector('.ss-next').addEventListener('click', () => ssGo(key,  1));

        // Dot clicks
        dots.forEach(dot => {
            dot.addEventListener('click', () => ssGoTo(key, parseInt(dot.dataset.index)));
        });

        // Label clicks
        labels.forEach((label, i) => {
            label.addEventListener('click', () => ssGoTo(key, i));
        });

        // Auto-advance every 4 s (pauses on hover)
        const timer = setInterval(() => ssGo(key, 1), 4000);
        slideshowState[key].autoTimer = timer;

        wrapper.addEventListener('mouseenter', () => clearInterval(slideshowState[key].autoTimer));
        wrapper.addEventListener('mouseleave', () => {
            clearInterval(slideshowState[key].autoTimer);
            slideshowState[key].autoTimer = setInterval(() => ssGo(key, 1), 4000);
        });
    });
}

function ssGo(key, dir) {
    const state = slideshowState[key];
    if (!state) return;
    const next = (state.current + dir + state.total) % state.total;
    ssGoTo(key, next);
}

function ssGoTo(key, next) {
    const state   = slideshowState[key];
    if (!state || next === state.current) return;

    const wrapper = document.getElementById(key);
    const slides  = wrapper.querySelectorAll('.ss-slide');
    const dots    = wrapper.querySelectorAll('.ss-dot');
    const labels  = wrapper.querySelectorAll('.ss-label');

    // Outgoing
    slides[state.current].classList.add('exit-left');
    slides[state.current].classList.remove('active');

    // Incoming — position it off-screen right first
    slides[next].classList.add('enter-right');
    slides[next].classList.remove('exit-left');

    // Force reflow so transition fires
    slides[next].getBoundingClientRect();

    requestAnimationFrame(() => {
        slides[next].classList.remove('enter-right');
        slides[next].classList.add('active');
    });

    // After transition, clean up exit class
    setTimeout(() => {
        slides[state.current].classList.remove('exit-left');
    }, 460);

    // Update dots & labels
    dots.forEach((d, i)  => d.classList.toggle('active',  i === next));
    labels.forEach((l, i) => l.classList.toggle('active', i === next));

    state.current = next;
}


/* ═══════════════════════════════════════════
   PROJECT MODAL DATA
═══════════════════════════════════════════ */
const projectData = {

    freelanceflow: {
        icon: '<i class="ri-file-list-3-line"></i>', iconClass: 'java-icon',
        title: 'FreelanceFlow', subtitle: 'Project & Invoice Manager',
        github: 'https://github.com/akanksha-2104/FreelanceFlow', // ✏️ update with exact repo URL
        tags: [
            { label: 'Java', cls: 'tag-java' }, { label: 'Spring Boot', cls: 'tag-spring' },
            { label: 'Full Stack', cls: 'tag' }, { label: 'REST API', cls: 'tag' }
        ],
        description: 'FreelanceFlow is a production-grade full-stack platform designed to eliminate the chaos of freelance project management. It consolidates client management, project tracking, task assignment, time logging, and automated invoicing — built with clean layered architecture and real-world utility as the primary goal.',
        highlights: [
            { icon: 'ri-layout-3-line',       text: 'Layered architecture: Controller → Service → Repository with strict separation of concerns.' },
            { icon: 'ri-shield-keyhole-line',  text: 'Spring Security + JWT for stateless authentication and role-based access control.' },
            { icon: 'ri-file-pdf-2-line',      text: 'Dynamic PDF invoice generation using iText7 library with branded, professional templates.' },
            { icon: 'ri-mail-send-line',       text: 'Automated email delivery via JavaMailSender with SMTP integration on invoice send.' },
            { icon: 'ri-database-2-line',      text: 'JPA/Hibernate ORM with MySQL — optimized queries, bidirectional relationships, indexed lookups.' },
            { icon: 'ri-time-line',            text: 'Integrated time tracking linked directly to project billing and invoice calculation.' }
        ],
        tech: ['Java', 'Spring Boot', 'Spring Security', 'JWT', 'React.js', 'Axios', 'MySQL', 'JPA/Hibernate', 'iText7', 'JavaMailSender', 'Maven']
    },

    vaultlock: {
        icon: '<i class="ri-lock-password-line"></i>', iconClass: 'spring-icon',
        title: 'VaultLock', subtitle: 'Defense-in-Depth File Security System',
        github: 'https://github.com/akanksha-2104/VaultLock-Data-Protection-website', // ✏️ update with exact repo URL
        tags: [
            { label: 'Java', cls: 'tag-java' }, { label: 'Spring Boot', cls: 'tag-spring' },
            { label: 'Security', cls: 'tag' },  { label: 'MongoDB', cls: 'tag' }
        ],
        description: 'I built this to solve a problem I noticed in common file-sharing tools — they authenticate once and then blindly trust the session, with no monitoring, no access granularity, and no protection against persistent attackers. My system takes a defense-in-depth approach: every request is authenticated from scratch using HTTP Basic validated against BCrypt-hashed passwords, files have three-tier access control enforced at the service layer, every action is written to an immutable audit log, and geographic login anomalies are detected and flagged. The most interesting security feature is the honeypot — instead of locking accounts after failed logins, which gives attackers confirmation of valid credentials, it silently serves them a fake dashboard while the real account remains untouched and the breach attempt is recorded. The stack is React and Spring Boot with MongoDB, and the architecture is deliberately stateless so it can scale horizontally without session synchronization.',
        highlights: [
            { icon: 'ri-ghost-line',       text: 'Honeypot — attackers served a fake dashboard silently, real account untouched, breach recorded.' },
            { icon: 'ri-map-pin-2-line',   text: 'Geographic login anomaly detection — flags access from unexpected locations.' },
            { icon: 'ri-shield-user-line', text: 'Three-tier RBAC (OWNER / EDITOR / READER) enforced at the service layer, not just the controller.' },
            { icon: 'ri-history-line',     text: 'Immutable audit log — every action recorded, tamper-resistant by design.' },
            { icon: 'ri-key-2-line',       text: 'Per-request BCrypt authentication — no session trust. Stateless; scales horizontally.' }
        ],
        tech: ['Java', 'Spring Boot', 'BCrypt', 'MongoDB', 'React.js', 'JWT', 'HTTP Basic Auth', 'Spring Security', 'Maven']
    },

    tomato: {
        icon: '<i class="ri-leaf-line"></i>', iconClass: 'ai-icon',
        title: 'Tomato Leaf Disease Detection', subtitle: 'AI-Powered Agricultural Solution',
        github: 'https://github.com/akanksha-2104/Tomato-disease-detection-and-treatment-recommendation-system',
        tags: [
            { label: 'AI / ML', cls: 'tag' }, { label: 'TensorFlow', cls: 'tag' },
            { label: 'React.js', cls: 'tag' }, { label: 'Flask', cls: 'tag' }
        ],
        description: 'Led a team of 3 to develop an end-to-end AI-powered plant disease detection system to help farmers quickly identify and treat tomato crop diseases. Uses two-phase MobileNetV2 transfer learning to classify diseases from leaf images with 97.11% accuracy across 11 classes.',
        highlights: [
            { icon: 'ri-brain-line',          text: 'Two-phase MobileNetV2 transfer learning — fine-tuned on a domain-specific disease dataset.' },
            { icon: 'ri-percent-line',         text: '97.11% classification accuracy across 11 disease classes, validated on a held-out test split.' },
            { icon: 'ri-medicine-bottle-line', text: 'Smart treatment recommendation engine — personalized solutions per detected disease class.' },
            { icon: 'ri-community-line',       text: 'Community platform for farmer knowledge sharing and peer-to-peer support.' },
            { icon: 'ri-flask-line',           text: 'Flask API backend serving predictions; React.js frontend for image upload and results display.' }
        ],
        tech: ['Python', 'TensorFlow', 'MobileNetV2', 'Flask', 'React.js', 'Firebase', 'SQLite']
    },

    foodquality: {
        icon: '<i class="ri-smartphone-line"></i>', iconClass: 'mobile-icon',
        title: 'Food Quality Detection App', subtitle: 'Native Android Application',
        github: 'https://github.com/akanksha-2104/Food-Quality-Detection-app',
        tags: [
            { label: 'Android', cls: 'tag' }, { label: 'Kotlin', cls: 'tag' },
            { label: 'Gemini API', cls: 'tag' }, { label: 'Firebase', cls: 'tag' }
        ],
        description: 'A native Android application for food safety verification that helps consumers make informed decisions about packaged products. Combines barcode scanning, real-time government regulatory validation via the FSSAI API, and AI-powered health analysis through Google Gemini into a seamless mobile experience.',
        highlights: [
            { icon: 'ri-barcode-line',           text: 'Barcode scanning for instant product lookup and safety verification.' },
            { icon: 'ri-government-line',        text: 'Real-time FSSAI license validation via government API — checks regulatory compliance on the fly.' },
            { icon: 'ri-robot-2-line',           text: 'Google Gemini API integration for AI-powered, personalized health reports per scanned product.' },
            { icon: 'ri-bar-chart-grouped-line', text: 'Dynamic health analytics dashboard built with MPAndroidChart library.' },
            { icon: 'ri-database-line',          text: 'Firebase backend for real-time data sync and persistent user scan history.' }
        ],
        tech: ['Kotlin', 'Android SDK', 'Gemini API', 'Firebase', 'MPAndroidChart', 'FSSAI API', 'ZXing']
    },

    analytics: {
        icon: '<i class="ri-bar-chart-2-line"></i>', iconClass: 'data-icon',
        title: 'Data Analytics Internship', subtitle: 'AICTE & Vodafone Idea Foundation',
        github: 'https://drive.google.com/file/d/1URBce5i1RMNkB56GlXWeWvLbh6M4qxSC/view?usp=sharing',
        tags: [
            { label: 'Python', cls: 'tag' }, { label: 'Pandas', cls: 'tag' }, { label: 'Internship', cls: 'tag' }
        ],
        description: 'Completed a specialized virtual internship in Conversational Data Analysis with Large Language Models (LLMs) under AICTE and Vodafone Idea Foundation. Applied data science techniques to real-world datasets to extract meaningful business insights.',
        highlights: [
            { icon: 'ri-home-4-line',    text: 'Analyzed Airbnb booking dataset — pricing patterns, demand trends, host performance metrics.' },
            { icon: 'ri-movie-2-line',   text: 'Processed Netflix catalog with 7,789 titles — genre distribution, release trends, ratings.' },
            { icon: 'ri-filter-3-line',  text: 'Applied data cleaning, null handling, type correction, and transformation using Pandas.' },
            { icon: 'ri-line-chart-line', text: 'Visual storytelling dashboards with Matplotlib and Seaborn for stakeholder reporting.' },
            { icon: 'ri-robot-line',     text: 'Explored conversational data analysis using LLMs for natural language querying.' }
        ],
        tech: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'NumPy', 'Jupyter Notebook', 'LLMs']
    }
};


/* ═══════════════════════════════════════════
   PROJECT MODAL — open / close
═══════════════════════════════════════════ */
function openProjectModal(id) {
    const data  = projectData[id];
    if (!data) return;
    const modal = document.getElementById('project-modal');
    const body  = document.getElementById('project-modal-body');
    if (!modal || !body) return;

    const tagsHTML = data.tags.map(t => `<span class="tag ${t.cls}">${t.label}</span>`).join('');
    const hlHTML   = data.highlights.map(h =>
        `<li><i class="${h.icon}"></i><span>${h.text}</span></li>`).join('');
    const techHTML = data.tech.map(t => `<span>${t}</span>`).join('');
    const ghBtn    = data.github
        ? `<a href="${data.github}" target="_blank" rel="noopener noreferrer" class="pm-github-btn">
               <i class="ri-github-fill"></i> View on GitHub
           </a>`
        : '';

    body.innerHTML = `
        <div class="pm-header">
            <div class="pm-banner">
                <div class="pm-icon ${data.iconClass}">${data.icon}</div>
                <div class="pm-title-group">
                    <h2 class="pm-title">${data.title}</h2>
                    <span class="pm-subtitle">${data.subtitle}</span>
                </div>
            </div>
            <div class="pm-tags">${tagsHTML}</div>
            <div class="pm-divider"></div>
        </div>
        <div class="pm-body">
            <p class="pm-section-label">Overview</p>
            <p class="pm-description">${data.description}</p>
            <p class="pm-section-label">Key Features &amp; Highlights</p>
            <ul class="pm-highlights">${hlHTML}</ul>
            <p class="pm-section-label">Tech Stack</p>
            <div class="pm-tech-grid">${techHTML}</div>
        </div>
        <div class="pm-footer">
            ${ghBtn}
            <button class="pm-close-text" id="pm-close-btn">Close ✕</button>
        </div>`;

    body.querySelector('#pm-close-btn')
        .addEventListener('click', closeProjectModal);

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Lightbox for screenshot images
const lightbox = document.createElement('div');
lightbox.className = 'ss-img-lightbox';
lightbox.innerHTML = '<img id="lightbox-img" src="" alt="Screenshot">';
document.body.appendChild(lightbox);

document.querySelectorAll('.ss-real-img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', e => {
        e.stopPropagation();
        document.getElementById('lightbox-img').src = img.src;
        lightbox.classList.add('active');
    });
});

lightbox.addEventListener('click', () => lightbox.classList.remove('active'));

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') lightbox.classList.remove('active');
});