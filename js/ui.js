class UIManager {
    constructor() {
        this.currentLang = 'ru';
    }

    init() {
        this.setupModal();
        this.setupLanguageToggle();
        this.setupCustomCursor();
        this.updateTexts();
    }

    setupModal() {
        const aboutBtn = document.querySelector('[data-modal="about"]');
        const modalAbout = document.getElementById('modal-about');
        const closeBtns = document.querySelectorAll('.modal-close');

        aboutBtn.addEventListener('click', () => {
            modalAbout.classList.add('active');
        });

        closeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('active');
            });
        });
    }

    setupLanguageToggle() {
        const langToggle = document.getElementById('lang-toggle');
        langToggle.textContent = this.currentLang.toUpperCase();
        langToggle.addEventListener('click', () => {
            this.currentLang = this.currentLang === 'en' ? 'ru' : 'en';
            langToggle.textContent = this.currentLang.toUpperCase();
            this.updateTexts();
        });
    }

    setupCustomCursor() {
        if (CONFIG.isMobile) return;
        
        const cursor = document.querySelector('.custom-cursor');
        const interactives = document.querySelectorAll('.nav-item, .lang-switch, .github-link, .modal-close');
        
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
        });
    }

    updateTexts() {
        const data = CONFIG.translations[this.currentLang];
        document.querySelectorAll('[data-key]').forEach(el => {
            const key = el.dataset.key;
            if (data[key]) {
                const value = typeof data[key] === 'function' ? data[key]() : data[key];
                el.innerHTML = value;
            }
        });
    }

    hideLoader() {
        setTimeout(() => {
            document.getElementById('loader').classList.add('loader-hidden');
        }, 1500);
    }
}
