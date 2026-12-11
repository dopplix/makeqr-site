/* makeqr.io — "My QR codes": list, edit, and download editable QR codes */

(() => {
    const MQ = window.MQ;
    const T = MQ.t;
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    document.title = `${T('myTitle')} | makeqr.io`;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T(el.dataset.t); });
    document.querySelectorAll('.brand, #my-make').forEach((a) => { a.href = MQ.home; });

    // A management link carries the key after "#k=": adopt it, then clean the address bar.
    (function adoptKey() {
        const m = /[#&]k=([A-Za-z0-9_-]{20,80})/.exec(location.hash);
        if (!m) return;
        const current = MQ.owner.get();
        if (!current || current === m[1] || window.confirm(T('keySwitch'))) MQ.owner.set(m[1]);
        history.replaceState(null, '', location.pathname);
    })();

    const list = document.getElementById('my-list');
    const empty = document.getElementById('my-empty');
    const used = document.getElementById('my-used');
    const keyBox = document.getElementById('my-key');

    function qrFor(link, size, type) {
        return new QRCodeStyling({
            width: size, height: size, type,
            data: link.qr,
            margin: type === 'svg' && size <= 200 ? 0 : Math.max(16, Math.round(size * 0.05)),
            qrOptions: { typeNumber: 0, mode: 'Alphanumeric', errorCorrectionLevel: 'Q' },
            dotsOptions: { color: '#0a0a0d', type: 'square' },
            backgroundOptions: { color: '#ffffff' },
        });
    }

    async function download(link, format, size) {
        const blob = await qrFor(link, size, format === 'svg' ? 'svg' : 'canvas').getRawData(format);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = format === 'svg' ? `makeqr-${link.code}.svg` : `makeqr-${link.code}-${size}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (typeof gtag === 'function') gtag('event', 'qr_downloaded', { qr_type: 'url', qr_editable: true, file_format: format, file_size: size });
    }

    function card(link) {
        const el = document.createElement('article');
        el.className = 'my-card';
        const shortText = link.short.replace(/^https:\/\//, '');
        el.innerHTML = `
            <div class="my-qr" aria-hidden="true"></div>
            <div class="my-info">
                <div class="my-short">
                    <a href="${esc(link.short)}" target="_blank" rel="noopener">${esc(shortText)}</a>
                    <button class="btn-ghost btn-small my-copy" type="button">${esc(T('copy'))}</button>
                </div>
                <label class="field my-dest">
                    <span class="field-label">${esc(T('destLabel'))}</span>
                    <span class="my-dest-row">
                        <input class="field-input" type="url" value="${esc(link.dest)}" spellcheck="false" ${link.editable ? '' : 'disabled'}>
                        <button class="btn-solid my-save" type="button" disabled>${esc(T('save'))}</button>
                    </span>
                </label>
                <p class="my-msg" role="status" aria-live="polite">${link.editable ? '' : esc(T(link.status === 'active' ? 'locked' : 'blocked'))}</p>
                <dl class="my-meta">
                    <div><dt>${esc(T('scans'))}</dt><dd class="my-scans">${link.scans}</dd></div>
                    <div><dt>${esc(T('created'))}</dt><dd>${esc(MQ.fmtDate(link.created_at))}</dd></div>
                    <div><dt>${esc(T('until'))}</dt><dd>${esc(MQ.fmtDate(link.expires_at))}</dd></div>
                </dl>
                <div class="my-dl">
                    <button class="btn-ghost btn-small" type="button" data-format="svg">SVG</button>
                    <button class="btn-ghost btn-small" type="button" data-format="png" data-size="1024">PNG 1024</button>
                    <button class="btn-ghost btn-small" type="button" data-format="png" data-size="2048">PNG 2048</button>
                </div>
            </div>`;

        const holder = el.querySelector('.my-qr');
        qrFor(link, 160, 'svg').append(holder);
        const svg = holder.querySelector('svg');
        if (svg) { svg.setAttribute('viewBox', '0 0 160 160'); svg.removeAttribute('width'); svg.removeAttribute('height'); }

        const input = el.querySelector('.my-dest input');
        const save = el.querySelector('.my-save');
        const msg = el.querySelector('.my-msg');
        const say = (text, isError) => { msg.textContent = text; msg.classList.toggle('is-error', !!isError); };

        input.addEventListener('input', () => {
            save.disabled = !input.value.trim() || input.value.trim() === link.dest;
            say('');
        });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !save.disabled) save.click(); });
        save.addEventListener('click', async () => {
            save.disabled = true;
            try {
                const data = await MQ.api('PATCH', `/links/${link.code}`, { dest: input.value });
                link.dest = data.link.dest;
                input.value = link.dest;
                say(T('dynSaved'));
            } catch (err) {
                say(MQ.errorText(err), true);
                save.disabled = false;
            }
        });

        el.querySelector('.my-copy').addEventListener('click', async (e) => {
            try { await navigator.clipboard.writeText(link.short); e.currentTarget.textContent = T('copied'); }
            catch (err) { window.prompt(T('copy'), link.short); }
        });
        el.querySelectorAll('.my-dl button').forEach((b) => {
            b.addEventListener('click', () => download(link, b.dataset.format, parseInt(b.dataset.size || '1024', 10)));
        });
        return el;
    }

    async function load() {
        let data;
        try {
            data = await MQ.api('GET', '/links');
        } catch (err) {
            list.textContent = MQ.errorText(err);
            return;
        }
        list.textContent = '';
        const links = data.links || [];
        empty.hidden = links.length > 0;
        used.hidden = links.length === 0;
        keyBox.hidden = links.length === 0;
        if (links.length) used.textContent = T('myUsed', { n: links.length, limit: data.limit });
        links.forEach((l) => list.appendChild(card(l)));
    }

    document.getElementById('my-key-copy').addEventListener('click', async (e) => {
        const url = `${location.origin}/my/#k=${MQ.owner.get()}`;
        try { await navigator.clipboard.writeText(url); e.currentTarget.textContent = T('copied'); }
        catch (err) { window.prompt(T('keyCopy'), url); }
    });

    load();
})();
