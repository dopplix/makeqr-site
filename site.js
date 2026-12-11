/* makeqr.io — shared by every page: language, menu, and the editable-QR API client */

(() => {
    const STR = {
        en: {
            menu: 'Menu', make: 'Make a QR code', my: 'My QR codes', language: 'Language',
            dynToggle: 'Change the address after printing',
            dynHint: 'The QR holds a short makeqr.io address. Where it leads can be changed later.',
            dynCreate: 'Create editable QR', dynCreating: 'Creating',
            dynAddr: 'Address in this QR', dynDest: 'Leads to',
            dynSave: 'Save new address', dynSaved: 'Saved', dynManage: 'Manage in My QR codes',
            dynAnother: 'Create another', dynNotYet: 'Press the button to switch this QR to an editable one',
            dest_required: 'Enter the address to link', dest_too_long: 'The address is too long',
            dest_invalid: 'Not a valid web address', dest_blocked: 'This address cannot be used',
            limit_reached: 'Up to {n} editable codes are free', too_many: 'Too many requests, try again later',
            expired: 'The editing period has ended', blocked: 'This code has been disabled',
            network: 'Connection failed, try again', not_found: 'Not found',
            logo: 'Logo', logoPick: 'Choose image', logoRemove: 'Remove',
            logoHint: 'Placed in the center. Error correction is raised so the code still scans.',
            logoTooBig: 'Use an image under 2 MB',
            myTitle: 'My QR codes', mySub: 'Your editable QR codes. The list is kept in this browser.',
            myEmpty: 'No editable QR codes yet', myUsed: '{n} of {limit} free codes used',
            destLabel: 'Leads to', save: 'Save', scans: 'Scans', created: 'Created', until: 'Editable until',
            locked: 'Editing period ended', copy: 'Copy address', copied: 'Copied',
            keyTitle: 'Manage from another device',
            keyText: 'Open this link on another device to see the same list there. Anyone with the link can change your addresses, so keep it private.',
            keyCopy: 'Copy management link', keySwitch: 'This link belongs to a different list. Switch to it?',
            last7: 'Last 30 days', never: 'Not scanned yet',
        },
        ko: {
            menu: '메뉴', make: 'QR 만들기', my: '내 QR', language: '언어',
            dynToggle: '인쇄 후에도 주소 변경',
            dynHint: 'QR에는 makeqr.io 짧은 주소가 들어가고, 연결할 주소는 나중에 변경 가능',
            dynCreate: '수정 가능한 QR 만들기', dynCreating: '만드는 중',
            dynAddr: '이 QR에 들어간 주소', dynDest: '연결',
            dynSave: '주소 변경 저장', dynSaved: '저장됨', dynManage: '내 QR에서 관리',
            dynAnother: '새로 만들기', dynNotYet: '버튼을 눌러야 수정 가능한 QR로 전환',
            dest_required: '연결할 주소를 입력', dest_too_long: '주소가 너무 김',
            dest_invalid: '올바른 웹 주소가 아님', dest_blocked: '사용할 수 없는 주소',
            limit_reached: '수정 가능한 QR은 {n}개까지 무료', too_many: '요청이 많음, 잠시 후 다시 시도',
            expired: '수정 기한이 끝남', blocked: '중지된 QR',
            network: '연결 실패, 다시 시도', not_found: '찾을 수 없음',
            logo: '로고', logoPick: '이미지 선택', logoRemove: '제거',
            logoHint: '가운데에 들어감, 인식을 위해 오류 복원 수준을 자동으로 높임',
            logoTooBig: '2MB 이하 이미지만 가능',
            myTitle: '내 QR', mySub: '수정 가능한 QR 목록, 이 브라우저에 저장됨',
            myEmpty: '아직 만든 QR이 없음', myUsed: '무료 {limit}개 중 {n}개 사용',
            destLabel: '연결할 주소', save: '저장', scans: '스캔', created: '만든 날', until: '수정 가능 기한',
            locked: '수정 기한 만료', copy: '주소 복사', copied: '복사됨',
            keyTitle: '다른 기기에서 관리',
            keyText: '이 링크를 다른 기기에서 열면 같은 목록이 보임. 링크를 가진 사람은 주소를 바꿀 수 있으니 공유 주의',
            keyCopy: '관리 링크 복사', keySwitch: '이 링크는 다른 목록의 것입니다. 그 목록으로 바꿀까요?',
            last7: '최근 30일', never: '아직 스캔 없음',
        },
        zh: {
            menu: '菜单', make: '生成二维码', my: '我的二维码', language: '语言',
            dynToggle: '打印后仍可修改网址',
            dynHint: '二维码中保存的是 makeqr.io 短网址，跳转地址之后可以随时修改。',
            dynCreate: '生成可修改的二维码', dynCreating: '生成中',
            dynAddr: '二维码中的网址', dynDest: '跳转到',
            dynSave: '保存新地址', dynSaved: '已保存', dynManage: '在“我的二维码”中管理',
            dynAnother: '再生成一个', dynNotYet: '点击按钮后才会切换为可修改的二维码',
            dest_required: '请输入目标网址', dest_too_long: '网址过长',
            dest_invalid: '不是有效的网址', dest_blocked: '该网址无法使用',
            limit_reached: '可修改的二维码最多免费 {n} 个', too_many: '请求过多，请稍后再试',
            expired: '修改期限已结束', blocked: '该二维码已被停用',
            network: '连接失败，请重试', not_found: '未找到',
            logo: 'Logo', logoPick: '选择图片', logoRemove: '移除',
            logoHint: '显示在二维码中央，容错级别会自动提高以保证可识别。',
            logoTooBig: '请使用 2MB 以内的图片',
            myTitle: '我的二维码', mySub: '可修改的二维码列表，保存在此浏览器中。',
            myEmpty: '还没有可修改的二维码', myUsed: '已使用 {n} / {limit} 个免费额度',
            destLabel: '目标网址', save: '保存', scans: '扫码', created: '创建日期', until: '可修改至',
            locked: '修改期限已结束', copy: '复制网址', copied: '已复制',
            keyTitle: '在其他设备上管理',
            keyText: '在其他设备上打开此链接即可看到同一列表。持有链接的人可以修改你的网址，请勿外传。',
            keyCopy: '复制管理链接', keySwitch: '此链接属于另一个列表，要切换过去吗？',
            last7: '最近 30 天', never: '尚未被扫描',
        },
    };

    const LANGS = [
        { key: 'en', label: 'English', home: '/', htmlLang: 'en' },
        { key: 'ko', label: '한국어', home: '/ko/', htmlLang: 'ko' },
        { key: 'zh', label: '中文', home: '/zh/', htmlLang: 'zh-CN' },
    ];

    const docLang = (document.documentElement.lang || 'en').toLowerCase();
    const lang = docLang.startsWith('ko') ? 'ko' : docLang.startsWith('zh') ? 'zh' : 'en';
    const here = LANGS.find((l) => l.key === lang);

    function t(key, vars) {
        let s = (STR[lang] && STR[lang][key]) || STR.en[key] || key;
        if (vars) Object.keys(vars).forEach((k) => { s = s.replace(`{${k}}`, vars[k]); });
        return s;
    }

    /* ---------- owner key + API ---------- */

    const OWNER_KEY = 'makeqr-owner';
    const owner = {
        get() { try { return localStorage.getItem(OWNER_KEY) || ''; } catch (e) { return ''; } },
        set(v) { try { localStorage.setItem(OWNER_KEY, v); } catch (e) {} },
    };

    // Resolves to the parsed body; rejects with Error(code) where code is a STR key.
    async function api(method, path, body) {
        const headers = {};
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        const key = owner.get();
        if (key) headers.Authorization = `Bearer ${key}`;
        let res, data;
        try {
            res = await fetch(`/api${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
            data = await res.json();
        } catch (e) {
            throw new Error('network');
        }
        if (!res.ok) {
            const err = new Error((data && data.error) || 'network');
            err.data = data;
            throw err;
        }
        if (data.owner) owner.set(data.owner);
        return data;
    }

    function errorText(err) {
        const code = err && err.message;
        if (code === 'limit_reached') return t('limit_reached', { n: (err.data && err.data.limit) || 3 });
        return STR.en[code] ? t(code) : t('network');
    }

    /* ---------- menu ---------- */

    function buildMenu() {
        const topbar = document.querySelector('.topbar');
        if (!topbar) return;
        const old = topbar.querySelector('.lang');
        if (old) old.remove();

        const onMyPage = location.pathname.replace(/\/+$/, '') === '/my';
        const wrap = document.createElement('div');
        wrap.className = 'menu';
        const langItems = LANGS.map((l) => {
            const cur = l.key === lang ? ' aria-current="true"' : '';
            const href = onMyPage ? '/my/' : l.home;
            return `<a class="menu-item" href="${href}" hreflang="${l.htmlLang}" lang="${l.htmlLang}" data-lang="${l.key}"${cur}>${l.label}</a>`;
        }).join('');
        wrap.innerHTML = `
            <button class="menu-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="site-menu" aria-label="${t('menu')}">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
            </button>
            <div class="menu-panel" id="site-menu" hidden>
                <a class="menu-item" href="${here.home}"${onMyPage ? '' : ' aria-current="page"'}>${t('make')}</a>
                <a class="menu-item" href="/my/"${onMyPage ? ' aria-current="page"' : ''}>${t('my')}</a>
                <div class="menu-sep" role="separator"></div>
                <div class="menu-label">${t('language')}</div>
                ${langItems}
            </div>`;
        topbar.appendChild(wrap);

        const btn = wrap.querySelector('.menu-btn');
        const panel = wrap.querySelector('.menu-panel');
        const setOpen = (open) => {
            panel.hidden = !open;
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(panel.hidden); });
        document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) setOpen(false); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); }
        });
        // Remember an explicit language choice so "/" and "/my/" follow it.
        wrap.querySelectorAll('a[data-lang]').forEach((a) => {
            a.addEventListener('click', () => {
                try { localStorage.setItem('makeqr-lang', a.dataset.lang); } catch (e) {}
            });
        });
    }

    function fmtDate(sec) {
        const loc = lang === 'ko' ? 'ko-KR' : lang === 'zh' ? 'zh-CN' : 'en-US';
        try {
            return new Date(sec * 1000).toLocaleDateString(loc, { year: 'numeric', month: 'short', day: 'numeric' });
        } catch (e) {
            return new Date(sec * 1000).toISOString().slice(0, 10);
        }
    }

    window.MQ = { lang, home: here.home, t, api, owner, errorText, fmtDate };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildMenu);
    else buildMenu();
})();
