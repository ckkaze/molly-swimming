window.MollyApp = (() => {
    const KNOWN_EVENTS = [
        '2026 夢想盃 冬季',
        '2026 夢想盃 春季',
        '2026 基隆市中小聯運',
        '2026 全國北區Ａ',
        '2025 夢想盃 冬季',
        '2025 全國北區Ａ',
        '2025 松運 MIZUNO 盃',
        '2025 夢想盃 春季',
        '2025 基隆市中小聯運',
        '2024 夢想盃 冬季',
    ];

    function formatDate(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return isNaN(d) ? dateStr : d.toLocaleDateString('zh-TW');
    }

    /**
     * Convert swim time strings like "01:05.30" or "45.12" into total seconds.
     * Returns Infinity for invalid/empty values so they sort last.
     */
    function parseSwimTime(timeStr) {
        if (timeStr === null || timeStr === undefined) return Infinity;
        const cleaned = String(timeStr).trim();
        if (!cleaned) return Infinity;

        const parts = cleaned.split(':');
        if (parts.length === 2) {
            const mins = parseFloat(parts[0]);
            const secs = parseFloat(parts[1]);
            if (!isNaN(mins) && !isNaN(secs)) return mins * 60 + secs;
        } else if (parts.length === 1) {
            const secs = parseFloat(parts[0]);
            if (!isNaN(secs)) return secs;
        }
        return Infinity;
    }

    /**
     * Enhance #lightbox on event gallery pages with prev/next buttons,
     * photo counter, and keyboard navigation (ArrowLeft, ArrowRight, Escape).
     */
    function initEventLightbox() {
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        if (!lightbox || !lightboxImg) return;

        const galleryImgs = Array.from(document.querySelectorAll('.image-card img'));
        if (galleryImgs.length === 0) return;

        let currentIndex = 0;

        // Prevent clicking the enlarged image from closing the modal
        lightboxImg.addEventListener('click', (e) => e.stopPropagation());

        let prevBtn = document.getElementById('lightbox-prev');
        if (!prevBtn) {
            prevBtn = document.createElement('button');
            prevBtn.id = 'lightbox-prev';
            prevBtn.type = 'button';
            prevBtn.className = 'lightbox-nav-btn';
            prevBtn.setAttribute('aria-label', '上一張');
            prevBtn.innerHTML = '&#8249;';
            lightbox.appendChild(prevBtn);
        }

        let nextBtn = document.getElementById('lightbox-next');
        if (!nextBtn) {
            nextBtn = document.createElement('button');
            nextBtn.id = 'lightbox-next';
            nextBtn.type = 'button';
            nextBtn.className = 'lightbox-nav-btn';
            nextBtn.setAttribute('aria-label', '下一張');
            nextBtn.innerHTML = '&#8250;';
            lightbox.appendChild(nextBtn);
        }

        let counter = document.getElementById('lightbox-counter');
        if (!counter) {
            counter = document.createElement('div');
            counter.id = 'lightbox-counter';
            lightbox.appendChild(counter);
        }

        function showAt(index) {
            currentIndex = (index + galleryImgs.length) % galleryImgs.length;
            lightboxImg.src = galleryImgs[currentIndex].src;
            counter.textContent = `${currentIndex + 1} / ${galleryImgs.length}`;
        }

        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showAt(currentIndex - 1);
        });

        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showAt(currentIndex + 1);
        });

        window.openLightbox = function openLightbox(element) {
            const img = element.querySelector('img');
            const idx = galleryImgs.indexOf(img);
            showAt(idx >= 0 ? idx : 0);
            lightbox.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        };

        window.closeLightbox = function closeLightbox() {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto';
        };

        document.addEventListener('keydown', (e) => {
            if (lightbox.style.display !== 'flex') return;
            if (e.key === 'Escape') window.closeLightbox();
            else if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
            else if (e.key === 'ArrowRight') showAt(currentIndex + 1);
        });
    }

    const THEME_STORAGE_KEY = 'molly_theme';
    const THEMES = [
        { id: 'day', label: '☀️ 日' },
        { id: 'night', label: '🌙 夜' },
        { id: 'pokemon', label: '⚡ 寶可夢' },
    ];

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            return THEMES.some(t => t.id === saved) ? saved : 'day';
        } catch {
            return 'day';
        }
    }

    function applyTheme(themeId) {
        const valid = THEMES.some(t => t.id === themeId) ? themeId : 'day';
        document.documentElement.setAttribute('data-theme', valid);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, valid);
        } catch {
            // Ignore storage errors in restricted contexts
        }
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === valid);
        });
    }

    function initThemeSwitcher() {
        const navRow = document.querySelector('nav .flex.justify-between.items-center');
        if (!navRow || document.getElementById('theme-switcher')) return;

        const switcher = document.createElement('div');
        switcher.id = 'theme-switcher';
        switcher.className = 'theme-switcher';
        switcher.setAttribute('role', 'group');
        switcher.setAttribute('aria-label', '頁面風格切換');

        const currentTheme = getSavedTheme();
        THEMES.forEach(theme => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'theme-btn' + (theme.id === currentTheme ? ' active' : '');
            btn.dataset.theme = theme.id;
            btn.textContent = theme.label;
            btn.addEventListener('click', () => applyTheme(theme.id));
            switcher.appendChild(btn);
        });

        navRow.appendChild(switcher);
        applyTheme(currentTheme);
    }

    // Apply saved theme immediately on script load
    applyTheme(getSavedTheme());

    return {
        KNOWN_EVENTS,
        formatDate,
        parseSwimTime,
        initEventLightbox,
        applyTheme,
        initThemeSwitcher,
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    window.MollyApp.initThemeSwitcher();
    window.MollyApp.initEventLightbox();
});
