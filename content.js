// nVampeta - content script (sem jQuery, MV3)
// Tudo roda localmente. Nenhuma requisicao a servidor externo, nenhum dado coletado.
(function () {
    'use strict';

    // Evita rodar duas vezes na mesma pagina
    if (window.__nVampetaLoaded) return;
    window.__nVampetaLoaded = true;

    const IMGS = [
        chrome.runtime.getURL('imgs/vTRZfOC.jpg'),
        chrome.runtime.getURL('imgs/PcOdbvv.jpg')
    ];
    const AUDIO_URL = chrome.runtime.getURL('Audio.mp3');

    const DEFAULTS = {
        enabled: true,
        intensity: 50,          // 0-100 (50 = valores "de referencia")
        rotation: true,
        blur: true,
        audio: true,
        fakeLoading: true,
        drunkScroll: true,
        nameSwap: true,
        imageSwap: true,
        audioIntervalMin: 2,
        friendName: 'Alberto'
    };

    const nVampeta = {
        cfg: DEFAULTS,
        timers: [],
        rafId: null,
        observer: null,
        seenText: new WeakSet(),

        // fator de intensidade: 50 => 1.0
        f: function () {
            return Math.max(0, this.cfg.intensity) / 50;
        },

        // ---------- 1. ROTACAO LENTA ----------
        startRotation: function () {
            const SPEED = 0.02 * this.f(); // graus por segundo
            let angle = 0;
            let last = performance.now();
            const root = document.documentElement;
            root.style.transformOrigin = 'center center';
            const tick = (now) => {
                const dt = (now - last) / 1000;
                last = now;
                angle += SPEED * dt;
                root.style.transform = `rotate(${angle}deg)`;
                this.rafId = requestAnimationFrame(tick);
            };
            this.rafId = requestAnimationFrame(tick);
        },

        // ---------- 2. BLUR ALEATORIO ----------
        injectBlurStyle: function () {
            if (document.getElementById('nvampeta-blur-style')) return;
            const st = document.createElement('style');
            st.id = 'nvampeta-blur-style';
            st.textContent = '.nvampeta-blur{filter:blur(2.2px)!important;transition:filter .4s ease;}';
            (document.head || document.documentElement).appendChild(st);
        },
        applyBlur: function (root) {
            const prob = 0.03 * this.f();
            const ps = (root || document).querySelectorAll('p:not([data-nv-blur])');
            ps.forEach((p) => {
                p.setAttribute('data-nv-blur', '1');
                if (Math.random() < prob) p.classList.add('nvampeta-blur');
            });
        },

        // ---------- 3. AUDIO AO CLICAR ----------
        startAudio: function () {
            // Toca ao clicar em qualquer lugar da pagina. O clique e um gesto do
            // usuario, entao o Chrome nao bloqueia o autoplay.
            // audioIntervalMin funciona como limite: no maximo 1 toque a cada N min.
            // (defina 0 nas opcoes para tocar em TODO clique.)
            const intervalMs = Math.max(0, this.cfg.audioIntervalMin) * 60 * 1000;
            let last = -Infinity;

            const audio = new Audio(AUDIO_URL);
            audio.preload = 'auto';
            audio.volume = 0.8;
            audio.load();

            const play = () => {
                const now = Date.now();
                if (now - last < intervalMs) return; // throttle
                last = now;
                try {
                    audio.currentTime = 0;
                    audio.play().catch(() => {});
                } catch (e) {}
            };

            // captura na fase de captura para pegar o clique mesmo que a pagina
            // impeca a propagacao
            document.addEventListener('click', play, true);
        },

        // ---------- 4. DELAY FAKE DE "CARREGANDO" ----------
        injectSpinnerStyle: function () {
            if (document.getElementById('nvampeta-spin-style')) return;
            const st = document.createElement('style');
            st.id = 'nvampeta-spin-style';
            st.textContent =
                '.nvampeta-overlay{position:fixed;inset:0;background:rgba(255,255,255,.92);' +
                'z-index:2147483646;display:flex;align-items:center;justify-content:center;}' +
                '.nvampeta-spinner{width:52px;height:52px;border:5px solid #ccc;border-top-color:#333;' +
                'border-radius:50%;animation:nvspin .8s linear infinite;}' +
                '@keyframes nvspin{to{transform:rotate(360deg);}}';
            (document.head || document.documentElement).appendChild(st);
        },
        showFakeLoading: function () {
            if (!document.body) return;
            const ov = document.createElement('div');
            ov.className = 'nvampeta-overlay';
            const sp = document.createElement('div');
            sp.className = 'nvampeta-spinner';
            ov.appendChild(sp);
            document.body.appendChild(ov);
            setTimeout(() => ov.remove(), 5000);
        },
        startFakeLoading: function () {
            // uma vez logo no inicio, depois em intervalos aleatorios
            setTimeout(() => this.showFakeLoading(), 1500);
            const schedule = () => {
                const base = 90000 / this.f(); // ~90s em intensidade 50
                const delay = base + Math.random() * base;
                const t = setTimeout(() => { this.showFakeLoading(); schedule(); }, delay);
                this.timers.push(t);
            };
            schedule();
        },

        // ---------- 5. SCROLL BEBADO ----------
        startDrunkScroll: function () {
            const schedule = () => {
                const base = 25000 / this.f(); // ~25s em intensidade 50
                const delay = base + Math.random() * base;
                const t = setTimeout(() => {
                    const amt = (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 60) * this.f();
                    try { window.scrollBy({ top: amt, behavior: 'smooth' }); } catch (e) { window.scrollBy(0, amt); }
                    schedule();
                }, delay);
                this.timers.push(t);
            };
            schedule();
        },

        // ---------- 6. NOME DE UM AMIGO EM TUDO (aleatorio) ----------
        swapNames: function (root) {
            const name = this.cfg.friendName || 'Alberto';
            const prob = 0.03 * this.f(); // ~3% das palavras
            const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, INPUT: 1, SELECT: 1 };
            const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
                acceptNode: (node) => {
                    if (this.seenText.has(node)) return NodeFilter.FILTER_REJECT;
                    if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                    const p = node.parentNode;
                    if (!p || SKIP[p.nodeName]) return NodeFilter.FILTER_REJECT;
                    if (p.isContentEditable) return NodeFilter.FILTER_REJECT;
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            const nodes = [];
            let n;
            while ((n = walker.nextNode())) nodes.push(n);
            nodes.forEach((node) => {
                this.seenText.add(node);
                const parts = node.nodeValue.split(/(\s+)/);
                let changed = false;
                for (let i = 0; i < parts.length; i++) {
                    if (/^\s*$/.test(parts[i]) || parts[i].length < 3) continue;
                    if (Math.random() < prob) { parts[i] = name; changed = true; }
                }
                if (changed) node.nodeValue = parts.join('');
            });
        },

        // ---------- 7. TROCA DE IMAGENS ----------
        processImage: function (img) {
            if (img.getAttribute('data-vampeta-processed')) return;
            if (img.src && img.src.startsWith('data:')) return;
            if (IMGS.includes(img.src)) return;
            img.setAttribute('data-vampeta-processed', 'true');
            const replace = () => {
                const rect = img.getBoundingClientRect();
                const w = img.offsetWidth || img.naturalWidth || rect.width;
                const h = img.offsetHeight || img.naturalHeight || rect.height;
                if (w > 10 && h > 10) {
                    img.style.width = w + 'px';
                    img.style.height = h + 'px';
                    img.style.objectFit = 'cover';
                    const pick = IMGS[Math.floor(Math.random() * IMGS.length)];
                    img.src = pick;
                    img.alt = 'Alberto';
                    if (img.srcset) img.srcset = pick;
                    if (img.getAttribute('data-src')) img.setAttribute('data-src', pick);
                    if (img.getAttribute('data-srcset')) img.setAttribute('data-srcset', pick);
                }
            };
            if (img.complete && img.naturalWidth > 0) replace();
            else img.addEventListener('load', replace, { once: true });
        },
        processPicture: function (pic) {
            if (pic.getAttribute('data-vampeta-processed')) return;
            pic.setAttribute('data-vampeta-processed', 'true');
            pic.querySelectorAll('source').forEach((s) => {
                if (s.srcset && !s.srcset.startsWith('data:')) {
                    s.srcset = IMGS[Math.floor(Math.random() * IMGS.length)];
                }
            });
            const img = pic.querySelector('img');
            if (img) this.processImage(img);
        },
        applyImages: function (root) {
            (root || document).querySelectorAll('picture:not([data-vampeta-processed])').forEach((p) => this.processPicture(p));
            (root || document).querySelectorAll('img:not([data-vampeta-processed])').forEach((i) => this.processImage(i));
        },

        // ---------- OBSERVADOR DE CONTEUDO NOVO ----------
        observe: function () {
            this.observer = new MutationObserver((mutations) => {
                mutations.forEach((m) => {
                    m.addedNodes.forEach((node) => {
                        if (node.nodeType !== Node.ELEMENT_NODE) return;
                        if (this.cfg.imageSwap) {
                            if (node.tagName === 'IMG') this.processImage(node);
                            else if (node.tagName === 'PICTURE') this.processPicture(node);
                            else this.applyImages(node);
                        }
                        if (this.cfg.blur) this.applyBlur(node);
                        if (this.cfg.nameSwap) this.swapNames(node);
                    });
                });
            });
            this.observer.observe(document.body || document.documentElement, {
                childList: true,
                subtree: true
            });
        },

        // ---------- INIT ----------
        init: function () {
            if (!this.cfg.enabled) return;

            if (this.cfg.rotation) this.startRotation();
            if (this.cfg.blur) { this.injectBlurStyle(); this.applyBlur(document); }
            if (this.cfg.audio) this.startAudio();
            if (this.cfg.fakeLoading) { this.injectSpinnerStyle(); this.startFakeLoading(); }
            if (this.cfg.drunkScroll) this.startDrunkScroll();
            if (this.cfg.imageSwap) this.applyImages(document);
            if (this.cfg.nameSwap) this.swapNames(document.body || document.documentElement);

            this.observe();
        }
    };

    // Le a config local e inicia
    chrome.storage.local.get(DEFAULTS, (cfg) => {
        nVampeta.cfg = Object.assign({}, DEFAULTS, cfg);
        const start = () => nVampeta.init();
        if (document.body) start();
        else document.addEventListener('DOMContentLoaded', start);
    });

    // Kill switch / mudanca de config: recarrega a aba para aplicar limpo
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;
        location.reload();
    });
})();
