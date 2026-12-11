/* makeqr.io — live QR generation */

(() => {
    const TYPE_LABEL = {
        url: 'URL', instagram: 'Instagram', text: 'Text',
        phone: 'Phone', sms: 'SMS', wifi: 'Wi-Fi',
    };

    const state = {
        type: 'url',
        fields: {
            'url.value': 'https://makeqr.io',
            'instagram.username': '',
            'text.value': '',
            'phone.number': '',
            'sms.number': '', 'sms.message': '',
            'wifi.ssid': '', 'wifi.password': '', 'wifi.encryption': 'WPA', 'wifi.hidden': false,
        },
        style: {
            fg: '#0a0a0d',
            bg: '#ffffff',
            shape: 'square',
            logo: '',          // data URL of the center image, if any
        },
        // Editable QR: when on and a link exists, the QR holds the short address instead of the URL.
        dyn: { on: false, link: null },
    };

    const T = (window.MQ && window.MQ.t) || ((k) => k);

    /* ---------- payload builders ---------- */

    const escWifi = (s) => String(s).replace(/([\\;,:"])/g, '\\$1');

    function buildPayload() {
        const f = state.fields;
        switch (state.type) {
            case 'url':
                if (state.dyn.on && state.dyn.link) return state.dyn.link.qr;
                return f['url.value'].trim();
            case 'instagram': {
                let u = (f['instagram.username'] || '').trim()
                    .replace(/^@+/, '')
                    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
                    .replace(/[/?#].*$/, '');
                return u ? `https://www.instagram.com/${encodeURIComponent(u)}` : '';
            }
            case 'text':
                return f['text.value'];
            case 'phone': {
                const n = f['phone.number'].replace(/[^\d+]/g, '');
                return n ? `tel:${n}` : '';
            }
            case 'sms': {
                const n = f['sms.number'].replace(/[^\d+]/g, '');
                if (!n) return '';
                const body = f['sms.message'];
                return body ? `SMSTO:${n}:${body}` : `sms:${n}`;
            }
            case 'wifi': {
                const ssid = f['wifi.ssid'];
                if (!ssid) return '';
                const enc = f['wifi.encryption'] || 'nopass';
                const pass = f['wifi.password'];
                const hidden = f['wifi.hidden'] ? 'true' : 'false';
                const passPart = enc !== 'nopass' && pass ? `P:${escWifi(pass)};` : '';
                return `WIFI:T:${enc};S:${escWifi(ssid)};${passPart}H:${hidden};;`;
            }
        }
        return '';
    }

    function effectivePayload() {
        const p = buildPayload();
        return (p && p.trim()) ? p : 'https://makeqr.io';
    }

    /* ---------- qr setup ---------- */

    function cornerSquareType() {
        return ['dots'].includes(state.style.shape) ? 'dot'
             : ['rounded', 'classy-rounded'].includes(state.style.shape) ? 'extra-rounded'
             : 'square';
    }

    // Upper-case letters, digits and a few symbols fit QR's compact alphanumeric mode,
    // which is what keeps the short address small. Anything else needs byte mode.
    function qrMode(data) {
        return /^[0-9A-Z $%*+\-./:]+$/.test(data) ? 'Alphanumeric' : 'Byte';
    }

    // A center logo covers modules, so it needs the strongest error correction.
    function ecLevel() {
        return state.style.logo ? 'H' : 'Q';
    }

    function buildOptions(extra = {}, forDownload = false) {
        const data = effectivePayload();
        const opts = Object.assign({
            width: 480,
            height: 480,
            type: 'svg',
            data,
            qrOptions: { typeNumber: 0, mode: qrMode(data), errorCorrectionLevel: ecLevel() },
            dotsOptions: { color: state.style.fg, type: state.style.shape },
            backgroundOptions: { color: state.style.bg },
            cornersSquareOptions: { color: state.style.fg, type: cornerSquareType() },
            cornersDotOptions: { color: state.style.fg, type: state.style.shape === 'dots' ? 'dot' : '' },
        }, extra);
        if (state.style.logo) {
            opts.image = state.style.logo;
            opts.imageOptions = { hideBackgroundDots: true, imageSize: 0.34, margin: 6, saveAsBlob: true };
        }
        // Preview: zero margin — the qr-frame's white inset provides visual quiet zone.
        // Downloads include a proper 4-module quiet zone (~5% of width) so the file scans on its own.
        opts.margin = forDownload
            ? Math.max(16, Math.round((opts.width || 480) * 0.05))
            : 0;
        return opts;
    }

    let qr;
    const target = document.getElementById('qr-canvas');
    const frame = document.getElementById('qr-frame');

    // qr-code-styling renders the SVG without a viewBox, which makes CSS-scaled SVGs
    // clip their content (native 480px coords inside a smaller rendered box).
    // Patch the SVG every time it (re)renders so the QR scales cleanly.
    function patchSvgViewBox() {
        const svg = target.querySelector('svg');
        if (!svg) return;
        if (!svg.hasAttribute('viewBox')) {
            const w = svg.getAttribute('width') || '480';
            const h = svg.getAttribute('height') || '480';
            svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    }

    const svgObserver = new MutationObserver(() => patchSvgViewBox());

    function initQR() {
        target.innerHTML = '';
        qr = new QRCodeStyling(buildOptions());
        qr.append(target);
        patchSvgViewBox();
        svgObserver.observe(target, { childList: true, subtree: true });
        updateMeta();
        applyFrameBg();
    }

    function updateQR() {
        if (!qr) return;
        qr.update(buildOptions());
        patchSvgViewBox();
        updateMeta();
        applyFrameBg();
    }

    function applyFrameBg() {
        frame.style.background = state.style.bg;
    }

    function updateMeta() {
        const data = effectivePayload();
        const bytes = new Blob([data]).size;
        document.getElementById('stat-bytes').textContent = `${bytes} B`;
        // Use the tab's own label so the stat follows the page language.
        const tab = document.querySelector(`.type[data-type="${state.type}"] span`);
        document.getElementById('stat-type').textContent =
            (tab && tab.textContent.trim()) || TYPE_LABEL[state.type] || '—';
        const ec = document.querySelector('.stage-stats .stat:nth-child(3) .stat-value');
        if (ec) ec.textContent = state.style.logo ? 'H · 30%' : 'Q · 25%';
    }

    /* ---------- input bindings ---------- */

    let updTimer;
    function scheduleUpdate() {
        clearTimeout(updTimer);
        updTimer = setTimeout(updateQR, 80);
    }

    document.querySelectorAll('[data-bind]').forEach((el) => {
        const key = el.dataset.bind;
        if (state.fields[key] !== undefined) {
            if (el.type === 'checkbox') el.checked = !!state.fields[key];
            else if (el.value === '' || el.value == null) el.value = state.fields[key];
        }
        const ev = el.type === 'checkbox' ? 'change' : 'input';
        el.addEventListener(ev, () => {
            state.fields[key] = el.type === 'checkbox' ? el.checked : el.value;
            scheduleUpdate();
        });
    });

    document.querySelectorAll('input[name="wifi-encryption"]').forEach((el) => {
        el.addEventListener('change', () => {
            if (el.checked) {
                state.fields['wifi.encryption'] = el.value;
                scheduleUpdate();
            }
        });
    });

    /* ---------- type tabs ---------- */

    document.querySelectorAll('.type').forEach((btn) => {
        btn.addEventListener('click', () => {
            const t = btn.dataset.type;
            if (t === state.type) return;
            state.type = t;
            document.querySelectorAll('.type').forEach((b) => b.removeAttribute('aria-current'));
            btn.setAttribute('aria-current', 'true');
            document.querySelectorAll('.form').forEach((f) => {
                const active = f.dataset.form === t;
                f.hidden = !active;
                f.classList.toggle('is-active', active);
            });
            const firstInput = document.querySelector(`.form[data-form="${t}"] .field-input`);
            if (firstInput) {
                setTimeout(() => firstInput.focus({ preventScroll: true }), 50);
            }
            updateQR();
        });
    });

    /* ---------- color swatches ---------- */

    document.querySelectorAll('.swatches').forEach((group) => {
        const target = group.dataset.target;
        group.querySelectorAll('.swatch:not(.swatch-custom)').forEach((sw) => {
            sw.addEventListener('click', () => {
                state.style[target] = sw.dataset.color;
                group.querySelectorAll('.swatch').forEach((s) => s.removeAttribute('aria-current'));
                sw.setAttribute('aria-current', 'true');
                const colorInput = group.querySelector('input[type="color"]');
                if (colorInput) colorInput.value = sw.dataset.color;
                scheduleUpdate();
            });
        });
        const colorInput = group.querySelector('input[type="color"]');
        if (colorInput) {
            colorInput.addEventListener('input', () => {
                state.style[target] = colorInput.value;
                group.querySelectorAll('.swatch').forEach((s) => s.removeAttribute('aria-current'));
                scheduleUpdate();
            });
        }
    });

    /* ---------- shape ---------- */

    document.querySelectorAll('.shape').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.style.shape = btn.dataset.shape;
            document.querySelectorAll('.shape').forEach((s) => s.removeAttribute('aria-current'));
            btn.setAttribute('aria-current', 'true');
            scheduleUpdate();
        });
    });

    /* ---------- export ---------- */

    async function downloadQR(format, size) {
        const opts = buildOptions({
            width: size || 1024,
            height: size || 1024,
            type: format === 'svg' ? 'svg' : 'canvas',
        }, true);
        const inst = new QRCodeStyling(opts);
        try {
            const blob = await inst.getRawData(format);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const name = state.type === 'url' && state.dyn.on && state.dyn.link ? `makeqr-${state.dyn.link.code}` : 'makeqr';
            a.download = format === 'svg' ? `${name}.svg` : `${name}-${size}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
            if (typeof gtag === 'function') {
                gtag('event', 'qr_downloaded', {
                    qr_type: state.type,
                    qr_editable: state.type === 'url' && state.dyn.on && !!state.dyn.link,
                    qr_logo: !!state.style.logo,
                    file_format: format,
                    file_size: size || 0,
                });
            }
        } catch (err) {
            console.error('Export failed:', err);
        }
    }

    document.querySelector('.export-primary').addEventListener('click', () => downloadQR('svg'));
    document.querySelectorAll('.export-png button').forEach((btn) => {
        btn.addEventListener('click', () => {
            downloadQR('png', parseInt(btn.dataset.size, 10));
        });
    });

    /* ---------- forms ---------- */

    // Pressing Enter in a field must not submit the form and reload the page.
    document.querySelectorAll('.form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

    /* ---------- center logo ---------- */

    (function setupLogo() {
        const body = document.querySelector('.customize-body');
        if (!body) return;
        const row = document.createElement('div');
        row.className = 'custom-row';
        row.innerHTML = `
            <span class="custom-row-label">${T('logo')}</span>
            <div class="logo-row">
                <span class="logo-thumb" hidden><img alt=""></span>
                <label class="btn-ghost logo-pick">
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>
                    <span>${T('logoPick')}</span>
                </label>
                <button class="btn-ghost logo-remove" type="button" hidden>${T('logoRemove')}</button>
            </div>
            <p class="field-hint logo-hint">${T('logoHint')}</p>`;
        body.appendChild(row);

        const input = row.querySelector('input[type="file"]');
        const thumb = row.querySelector('.logo-thumb');
        const removeBtn = row.querySelector('.logo-remove');
        const hint = row.querySelector('.logo-hint');

        function setLogo(dataUrl) {
            state.style.logo = dataUrl || '';
            thumb.hidden = !dataUrl;
            removeBtn.hidden = !dataUrl;
            if (dataUrl) thumb.querySelector('img').src = dataUrl;
            hint.textContent = T('logoHint');
            hint.classList.remove('is-error');
            updateQR();
        }

        // Photos straight off a phone are several megabytes; a logo in a QR never needs more than ~512px.
        function shrink(dataUrl, type) {
            return new Promise((resolve) => {
                if (type === 'image/svg+xml') return resolve(dataUrl);
                const img = new Image();
                img.onload = () => {
                    const max = 512, k = Math.min(1, max / Math.max(img.width, img.height));
                    if (k === 1 && dataUrl.length < 300000) return resolve(dataUrl);
                    const c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(img.width * k));
                    c.height = Math.max(1, Math.round(img.height * k));
                    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                    resolve(c.toDataURL('image/png'));
                };
                img.onerror = () => resolve('');
                img.src = dataUrl;
            });
        }

        input.addEventListener('change', () => {
            const file = input.files && input.files[0];
            input.value = '';
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) {
                hint.textContent = T('logoTooBig');
                hint.classList.add('is-error');
                return;
            }
            const reader = new FileReader();
            reader.onload = async () => {
                const out = await shrink(String(reader.result), file.type);
                if (out) setLogo(out);
            };
            reader.readAsDataURL(file);
        });
        removeBtn.addEventListener('click', () => setLogo(''));
    })();

    /* ---------- editable QR ---------- */

    (function setupDynamic() {
        const form = document.querySelector('.form[data-form="url"]');
        const MQ = window.MQ;
        if (!form || !MQ) return;
        const urlInput = form.querySelector('[data-bind="url.value"]');

        const box = document.createElement('div');
        box.className = 'dyn';
        box.innerHTML = `
            <label class="switch-row">
                <input type="checkbox" class="switch-input" id="dyn-toggle">
                <span class="switch" aria-hidden="true"></span>
                <span class="switch-text">${T('dynToggle')}</span>
            </label>
            <div class="dyn-body" hidden>
                <p class="field-hint dyn-hint">${T('dynHint')}</p>
                <div class="dyn-card" hidden>
                    <div class="dyn-line"><span class="dyn-key">${T('dynAddr')}</span><a class="dyn-short" target="_blank" rel="noopener"></a></div>
                    <div class="dyn-line"><span class="dyn-key">${T('dynDest')}</span><span class="dyn-dest"></span></div>
                </div>
                <div class="dyn-actions">
                    <button class="btn-solid dyn-create" type="button">${T('dynCreate')}</button>
                    <button class="btn-solid dyn-save" type="button" hidden>${T('dynSave')}</button>
                    <a class="btn-ghost dyn-manage" href="/my/" hidden>${T('dynManage')}</a>
                    <button class="btn-ghost dyn-another" type="button" hidden>${T('dynAnother')}</button>
                </div>
                <p class="dyn-msg" role="status" aria-live="polite"></p>
            </div>`;
        form.appendChild(box);

        const $ = (sel) => box.querySelector(sel);
        const toggle = $('#dyn-toggle'), bodyEl = $('.dyn-body'), card = $('.dyn-card');
        const createBtn = $('.dyn-create'), saveBtn = $('.dyn-save'), manage = $('.dyn-manage'), another = $('.dyn-another');
        const msg = $('.dyn-msg');

        function say(text, isError) {
            msg.textContent = text || '';
            msg.classList.toggle('is-error', !!isError);
        }

        function render() {
            const link = state.dyn.link;
            bodyEl.hidden = !state.dyn.on;
            card.hidden = !link;
            createBtn.hidden = !!link;
            manage.hidden = !link;
            another.hidden = !link;
            if (link) {
                const a = $('.dyn-short');
                a.textContent = link.short.replace(/^https:\/\//, '');
                a.href = link.short;
                $('.dyn-dest').textContent = link.dest;
                // Offer "save" only when the field differs from what the code points to now.
                const typed = urlInput.value.trim();
                saveBtn.hidden = !typed || typed === link.dest || `https://${typed}` === link.dest;
            } else {
                saveBtn.hidden = true;
            }
            updateQR();
        }

        toggle.addEventListener('change', () => {
            state.dyn.on = toggle.checked;
            say(state.dyn.on && !state.dyn.link ? T('dynNotYet') : '');
            render();
        });

        urlInput.addEventListener('input', () => { if (state.dyn.on) { say(''); render(); } });

        async function run(btn, busyText, fn) {
            const label = btn.textContent;
            btn.disabled = true;
            btn.textContent = busyText;
            say('');
            try {
                await fn();
            } catch (err) {
                say(MQ.errorText(err), true);
            } finally {
                btn.disabled = false;
                btn.textContent = label;
            }
        }

        createBtn.addEventListener('click', () => run(createBtn, T('dynCreating'), async () => {
            const data = await MQ.api('POST', '/links', { dest: urlInput.value });
            state.dyn.link = data.link;
            render();
            if (typeof gtag === 'function') gtag('event', 'editable_qr_created');
        }));

        saveBtn.addEventListener('click', () => run(saveBtn, T('dynCreating'), async () => {
            const data = await MQ.api('PATCH', `/links/${state.dyn.link.code}`, { dest: urlInput.value });
            state.dyn.link = data.link;
            render();
            say(T('dynSaved'));
        }));

        another.addEventListener('click', () => {
            state.dyn.link = null;
            say(T('dynNotYet'));
            render();
        });
    })();

    /* ---------- init ---------- */

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initQR);
    } else {
        initQR();
    }
})();
