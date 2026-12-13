// --- The Western Loop: journey page ---
// Reads journey/stops.json, which only ever holds stops that are at least a
// week old (scripts/publish-journey.js decides what goes in it). Nothing about
// future stops is in the page, so nothing here has to hide anything.
(function () {
  var mapEl = document.getElementById('journey-map');
  if (!mapEl) return;

  var listEl = document.getElementById('journey-list');
  var emptyEl = document.getElementById('journey-empty');
  var statsEl = document.getElementById('journey-stats');
  var panel = document.getElementById('journey-panel');
  var panelBody = document.getElementById('journey-panel-body');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var stops = [];
  var states = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parseDate(s) {
    var p = String(s).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function dateRange(a, b) {
    var d1 = parseDate(a), d2 = parseDate(b || a);
    var left = MONTHS[d1.getMonth()] + ' ' + d1.getDate();
    if (+d1 === +d2) return left;
    var right = (d1.getMonth() === d2.getMonth() ? '' : MONTHS[d2.getMonth()] + ' ') + d2.getDate();
    return left + ' to ' + right;
  }
  function imgDir(stop) { return 'assets/images/journey/' + stop.slug + '/'; }
  function photoCount(stop) { return (stop.photos || []).length; }

  // ---------- Map ----------

  function drawMap() {
    if (!states || !window.d3) return;
    var W = mapEl.clientWidth, H = mapEl.clientHeight;
    if (!W || !H) return;
    var narrow = W < 600;
    var projection = d3.geoConicEqualArea().parallels([29.5, 45.5]).rotate([96, 0])
      .fitExtent([[8, 8], [W - 8, H - 8]], states);
    var path = d3.geoPath(projection);

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Map of the stops so far">';
    svg += '<g class="journey-map__states">';
    states.features.forEach(function (f) { svg += '<path d="' + path(f) + '"/>'; });
    svg += '</g>';

    if (stops.length > 1) {
      var line = { type: 'LineString', coordinates: stops.map(function (s) { return [s.lon, s.lat]; }) };
      svg += '<path class="journey-map__route" d="' + path(line) + '"/>';
    }
    stops.forEach(function (s, i) {
      var p = projection([s.lon, s.lat]);
      if (!p) return;
      var last = i === stops.length - 1;
      svg += '<g class="journey-map__stop' + (last ? ' journey-map__stop--latest' : '') + '" data-slug="' + esc(s.slug) + '" tabindex="0" role="button" aria-label="' + esc(s.name) + ', ' + esc(dateRange(s.start, s.end)) + '">';
      if (last) svg += '<circle class="journey-map__pulse" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (narrow ? 9 : 12) + '"/>';
      svg += '<circle class="journey-map__dot" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (narrow ? 5 : 6) + '"/>';
      svg += '<text x="' + (p[0] + 10) + '" y="' + (p[1] + 4) + '">' + esc(s.name) + '</text>';
      svg += '</g>';
    });
    svg += '</svg>';
    mapEl.innerHTML = svg;
  }

  mapEl.addEventListener('click', function (e) {
    var g = e.target.closest('.journey-map__stop');
    if (g) openStop(g.getAttribute('data-slug'));
  });
  mapEl.addEventListener('keydown', function (e) {
    var g = e.target.closest && e.target.closest('.journey-map__stop');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openStop(g.getAttribute('data-slug')); }
  });

  // ---------- Stop list ----------
  function renderList() {
    if (!stops.length) {
      emptyEl.hidden = false;
      listEl.innerHTML = '';
      statsEl.textContent = '';
      return;
    }
    emptyEl.hidden = true;
    var regions = {};
    var photos = 0;
    stops.forEach(function (s) { if (s.region) regions[s.region] = 1; photos += photoCount(s); });
    statsEl.textContent = stops.length + (stops.length === 1 ? ' stop' : ' stops') + ' · ' +
      Object.keys(regions).length + (Object.keys(regions).length === 1 ? ' state' : ' states') + ' · ' +
      photos + ' photographs';

    listEl.innerHTML = stops.slice().reverse().map(function (s) {
      var cover = s.photos && s.photos.length
        ? '<img src="' + imgDir(s) + esc(s.cover || s.photos[0].n) + '-thumb.jpg" alt="' + esc((s.photos.find(function (p) { return p.n === (s.cover || s.photos[0].n); }) || s.photos[0]).alt) + '" loading="lazy">'
        : '<span class="journey-card__placeholder" aria-hidden="true"></span>';
      var counts = [];
      if (photoCount(s)) counts.push(photoCount(s) + ' photos');
      if ((s.posts || []).length) counts.push(s.posts.length + (s.posts.length === 1 ? ' post' : ' posts'));
      return '<li><button class="journey-card" data-slug="' + esc(s.slug) + '">' +
        '<span class="journey-card__media">' + cover + '</span>' +
        '<span class="journey-card__text">' +
        '<span class="journey-card__dates">' + esc(dateRange(s.start, s.end)) + '</span>' +
        '<span class="journey-card__name">' + esc(s.name) + '</span>' +
        '<span class="journey-card__meta">' + esc([s.region].concat(counts).filter(Boolean).join(' · ')) + '</span>' +
        '</span></button></li>';
    }).join('');
  }

  listEl.addEventListener('click', function (e) {
    var b = e.target.closest('.journey-card');
    if (b) openStop(b.getAttribute('data-slug'));
  });

  // ---------- Stop panel ----------
  var current = null;
  var lastFocus = null;

  function openStop(slug) {
    var stop = stops.find(function (s) { return s.slug === slug; });
    if (!stop) return;
    current = stop;
    lastFocus = document.activeElement;
    var html = '<p class="journey-panel__dates">' + esc(dateRange(stop.start, stop.end)) + (stop.region ? ' · ' + esc(stop.region) : '') + '</p>';
    html += '<h2 id="journey-panel-title">' + esc(stop.name) + '</h2>';
    if (stop.note) html += '<p class="journey-panel__note">' + esc(stop.note) + '</p>';
    if (photoCount(stop)) {
      html += '<div class="journey-gallery" id="journey-gallery"></div>';
    }
    if (stop.album) {
      html += '<a class="journey-panel__album" href="' + esc(stop.album) + '" target="_blank" rel="noopener">View the full-resolution album &rarr;</a>';
    }
    if ((stop.posts || []).length) {
      html += '<h3 class="journey-panel__subtitle">From the road</h3><div class="journey-posts">' +
        stop.posts.map(postHtml).join('') + '</div>';
    }
    panelBody.innerHTML = html;
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    panel.querySelector('.journey-panel__sheet').scrollTop = 0;
    panel.querySelector('.journey-panel__close').focus();
    if (location.hash !== '#' + slug) history.replaceState(null, '', '#' + slug);
    layoutGallery();
    loadEmbeds(stop);
  }

  function closeStop() {
    panel.hidden = true;
    document.body.style.overflow = '';
    current = null;
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  panel.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeStop();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden && lightbox.hidden) closeStop();
  });
  window.addEventListener('hashchange', function () {
    var slug = location.hash.slice(1);
    if (slug && (!current || current.slug !== slug)) openStop(slug);
  });

  // Justified rows: every image keeps its own aspect ratio and each row fills the width.
  function layoutGallery() {
    var g = document.getElementById('journey-gallery');
    if (!g || !current) return;
    var W = g.clientWidth;
    if (!W) return;
    var gap = 8;
    var target = W < 500 ? 150 : 230;
    var items = current.photos.map(function (p, i) {
      return { p: p, i: i, r: (p.w && p.h) ? p.w / p.h : 1.5 };
    });
    var rows = [], row = [], sum = 0;
    items.forEach(function (it) {
      row.push(it); sum += it.r;
      if (sum * target + gap * (row.length - 1) >= W) { rows.push({ items: row, sum: sum, full: true }); row = []; sum = 0; }
    });
    // A short last row still fills the width if that doesn't blow it up too much.
    if (row.length) rows.push({ items: row, sum: sum, full: sum * target >= W * 0.6 });
    var dir = imgDir(current);
    g.innerHTML = rows.map(function (rw) {
      var h = rw.full ? (W - gap * (rw.items.length - 1)) / rw.sum : target;
      return '<div class="journey-gallery__row">' + rw.items.map(function (it) {
        return '<button class="journey-gallery__item" data-i="' + it.i + '" style="width:' + (h * it.r).toFixed(1) + 'px;height:' + h.toFixed(1) + 'px">' +
          '<img src="' + dir + esc(it.p.n) + '-thumb.jpg" alt="' + esc(it.p.alt) + '" loading="lazy"></button>';
      }).join('') + '</div>';
    }).join('');
  }

  panelBody.addEventListener('click', function (e) {
    var b = e.target.closest('.journey-gallery__item');
    if (b) showLightbox(+b.getAttribute('data-i'));
  });

  // ---------- Social embeds ----------
  function youtubeId(p) {
    if (p.id) return p.id;
    var m = String(p.url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  function postHtml(p) {
    if (p.type === 'youtube') {
      var id = youtubeId(p);
      if (!id) return '';
      return '<div class="journey-post journey-post--youtube"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) +
        '" title="' + esc(p.title || 'YouTube video') + '" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    }
    if (p.type === 'instagram') {
      return '<div class="journey-post journey-post--instagram"><blockquote class="instagram-media" data-instgrm-permalink="' + esc(p.url) +
        '" data-instgrm-version="14"><a href="' + esc(p.url) + '" target="_blank" rel="noopener">View this post on Instagram</a></blockquote></div>';
    }
    if (p.type === 'tiktok') {
      var vid = (String(p.url).match(/video\/(\d+)/) || [])[1] || '';
      return '<div class="journey-post journey-post--tiktok"><blockquote class="tiktok-embed" cite="' + esc(p.url) + '" data-video-id="' + esc(vid) +
        '"><section><a href="' + esc(p.url) + '" target="_blank" rel="noopener">Watch on TikTok</a></section></blockquote></div>';
    }
    return '';
  }
  function addScript(src, onload) {
    var s = document.createElement('script');
    s.src = src; s.async = true;
    if (onload) s.onload = onload;
    document.body.appendChild(s);
  }
  function loadEmbeds(stop) {
    var types = (stop.posts || []).map(function (p) { return p.type; });
    if (types.indexOf('instagram') > -1) {
      if (window.instgrm) window.instgrm.Embeds.process();
      else addScript('https://www.instagram.com/embed.js');
    }
    // TikTok's script only scans the page when it runs, so load it fresh each time.
    if (types.indexOf('tiktok') > -1) addScript('https://www.tiktok.com/embed.js');
  }

  // ---------- Lightbox ----------
  var lightbox = document.getElementById('journey-lightbox');
  var lbImg = lightbox.querySelector('.journey-lightbox__img');
  var lbIndex = 0;
  function showLightbox(i) {
    if (!current) return;
    var n = current.photos.length;
    lbIndex = (i + n) % n;
    var p = current.photos[lbIndex];
    lbImg.src = imgDir(current) + p.n + '-full.jpg';
    lbImg.alt = p.alt || '';
    lightbox.hidden = false;
  }
  function hideLightbox() { lightbox.hidden = true; lbImg.removeAttribute('src'); }
  lightbox.querySelector('.journey-lightbox__close').addEventListener('click', hideLightbox);
  lightbox.querySelector('.journey-lightbox__nav--prev').addEventListener('click', function (e) { e.stopPropagation(); showLightbox(lbIndex - 1); });
  lightbox.querySelector('.journey-lightbox__nav--next').addEventListener('click', function (e) { e.stopPropagation(); showLightbox(lbIndex + 1); });
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) hideLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') hideLightbox();
    if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
  });
  var touchX = null;
  lightbox.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLightbox(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // ---------- Load ----------
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { drawMap(); layoutGallery(); }, 150);
  });

  Promise.all([
    fetch('journey/stops.json').then(function (r) { return r.json(); }),
    fetch('assets/journey/us-states-10m.json').then(function (r) { return r.json(); })
  ]).then(function (res) {
    stops = (res[0].stops || []).slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    if (window.topojson) {
      var all = topojson.feature(res[1], res[1].objects.states);
      // Lower 48 only: drop Alaska (02), Hawaii (15) and the territories (ids above 56).
      states = { type: 'FeatureCollection', features: all.features.filter(function (f) { return f.id !== '02' && f.id !== '15' && +f.id <= 56; }) };
    }
    drawMap();
    renderList();
    var slug = location.hash.slice(1);
    if (slug) openStop(slug);
  }).catch(function (e) {
    console.warn('Journey data could not load:', e);
    renderList();
  });
})();
