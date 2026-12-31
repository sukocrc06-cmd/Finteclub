/* Sponsorlar sayfası: site-data.json > sponsors listesini çizer. */
(function () {
    var ICONS = {
        maps: ['Konum', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'],
        instagram: ['Instagram', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>'],
        linkedin: ['LinkedIn', '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>']
    };
    // [tek sponsor, birden çok sponsor]
    var TITLES = {
        platin: ['Platin Sponsorumuz', 'Platin Sponsorlarımız'],
        altin: ['Altın Sponsorumuz', 'Altın Sponsorlarımız'],
        urun: ['Ürün ve Etkinlik Sponsorumuz', 'Ürün ve Etkinlik Sponsorlarımız']
    };
    var statusEl = document.getElementById('sponsors-status');
    var sponsors = null;

    function t(s) { return window.FTC_i18n ? window.FTC_i18n.t(s) : s; }
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
    // Linki olmayan sponsor tıklanamaz bir kutu olarak çizilir
    function box(s, cls, inner) {
        var u = safeUrl(s.url);
        return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" class="' + cls + '">' + inner + '</a>'
            : '<div class="' + cls + '" title="' + esc(s.name) + '">' + inner + '</div>';
    }
    function img(s) {
        return '<img src="' + esc(s.logo) + '" alt="' + esc(s.name) + '"' + (s.roundLogo ? ' class="round-logo"' : '') + '>';
    }
    function card(s, tier) {
        var cls = tier === 'platin' ? 'platin-card' : 'altin-card';
        var html = s.showName
            ? '<div class="' + cls + ' platin-card-labeled">' + box(s, 'platin-card-img-link', img(s)) + '<span class="sponsor-wordmark">' + esc(s.name) + '</span></div>'
            : box(s, cls, img(s));
        var icons = Object.keys(ICONS).map(function (k) {
            var u = safeUrl(s[k]);
            return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener" class="sponsor-social-btn" aria-label="' + esc(s.name + ' ' + ICONS[k][0]) + '">' + ICONS[k][1] + '</a>' : '';
        }).join('');
        return icons ? '<div class="platin-item">' + html + '<div class="sponsor-socials">' + icons + '</div></div>' : html;
    }
    function render() {
        if (!sponsors) return;
        document.querySelectorAll('[data-tier]').forEach(function (sec) {
            var tier = sec.dataset.tier;
            var list = sponsors.filter(function (s) { return s.tier === tier; });
            sec.hidden = !list.length;
            sec.querySelector('.tier-title').textContent = t(TITLES[tier][list.length > 1 ? 1 : 0]);
            var grid = sec.querySelector('.platin-grid, .altin-grid');
            grid.classList.toggle('altin-grid-single', tier === 'altin' && list.length === 1);
            grid.innerHTML = list.map(function (s) { return card(s, tier); }).join('');
        });
        // Kayan şerit: iki özdeş yarı; az sponsor varsa yarıyı ekranı dolduracak kadar tekrarla
        var one = sponsors.map(function (s) { return box(s, 'marquee-item', img(s)); }).join('');
        var half = sponsors.length ? new Array(Math.ceil(8 / sponsors.length) + 1).join(one) : '';
        document.querySelector('.sponsor-track').innerHTML = half + half;
        document.querySelector('.sponsor-marquee').hidden = !sponsors.length;
        document.querySelector('.marquee-hint').hidden = !sponsors.length;
        statusEl.hidden = true;
    }

    statusEl.textContent = t('Yükleniyor...');
    fetch('site-data.json?t=' + Date.now())
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
            sponsors = Array.isArray(d.sponsors) ? d.sponsors : [];
            render();
        })
        .catch(function () { statusEl.textContent = t('Sponsorlar yüklenemedi, sayfayı yenileyin.'); });
    document.addEventListener('ftc:langchange', render);
})();
