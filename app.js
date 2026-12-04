(function initAGFootballPro() {
  const P = "https://";
  const YT = P + "www.youtube." + "com/results?search_query=";

  // 1. حقن تنسيقات الأقسام الجديدة والبطاقات المباشرة
  const style = document.createElement('style');
  style.textContent = `
    .ag-tools { margin: 15px 0; display: flex; flex-direction: column; gap: 10px; }
    .ag-search { width: 100%; padding: 12px 15px; border-radius: 10px; border: 1px solid #2d3748; background: #1a202c; color: #fff; font-size: 15px; box-sizing: border-box; }
    .ag-tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 5px; }
    .ag-tab { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; padding: 8px 14px; border-radius: 20px; cursor: pointer; white-space: nowrap; font-size: 13px; }
    .ag-tab.active { background: #10b981; color: #000; font-weight: bold; border-color: #10b981; }
    .ag-full-text { color: #cbd5e1; font-size: 14.5px; line-height: 1.7; margin-top: 10px; background: rgba(15, 23, 42, 0.6); padding: 12px; border-radius: 8px; border-right: 3px solid #10b981; }
    .ag-vid-btn { display: inline-block; margin-top: 10px; background: #ef4444; color: #fff; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 13px; }
    .ag-matches-box { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 15px; margin: 20px 0; }
    .ag-match-row { display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #1e293b; font-size: 14px; }
    .ag-match-row:last-child { border-bottom: none; }
    .ag-comp-badge { background: #065f46; color: #6ee7b7; padding: 3px 8px; border-radius: 6px; font-size: 11px; }
  `;
  document.head.appendChild(style);

  let allArticles = [];
  let currentCat = 'all';
  let searchQuery = '';

  // 2. تحديث الشريط العلوي المتحرك بالعربية فقط وحذف أي نص أجنبي
  function updateTopTicker(articles) {
    const arabicHeadlines = articles
      .filter(a => /[\u0600-\u06FF]/.test(a.title))
      .slice(0, 6)
      .map(a => a.title)
      .join('   ⚽   ');

    if (!arabicHeadlines) return;

    // البحث عن جميع عناصر الشريط العلوي المحتملة في الصفحة وتحديثها
    const candidates = document.querySelectorAll('marquee, .ticker-content, .ticker-text, #ticker, .breaking-news, [class*="ticker"], [id*="ticker"]');
    candidates.forEach(el => {
      el.innerHTML = '🔴 عاجل: ' + arabicHeadlines;
    });

    // فحص إضافي لأي نص ألماني أو إنجليزي ظاهر في الشريط الأخضر العلوي
    document.querySelectorAll('div, span, p').forEach(el => {
      if (el.children.length === 0 && el.textContent.includes('VAR-Fehler')) {
        el.textContent = '🔴 عاجل: ' + arabicHeadlines;
      }
    });
  }

  // 3. عرض الأخبار مباشرة بدون زر "التفاصيل"
  function renderDirectNews() {
    const container = document.getElementById('news-list') || document.querySelector('.news-grid') || document.querySelector('#news') || document.querySelector('main');
    if (!container) return;

    if (!document.getElementById('ag-tools-bar')) {
      const tools = document.createElement('div');
      tools.id = 'ag-tools-bar';
      tools.className = 'ag-tools';
      tools.innerHTML = `
        <input type="text" id="ag-search-input" class="ag-search" placeholder="🔍 ابحث عن لاعب عربي، فريق، انتقالات، أو بطولة...">
        <div class="ag-tabs">
          <button class="ag-tab active" data-cat="all">الكل</button>
          <button class="ag-tab" data-cat="arab">🌟 المحترفين العرب</button>
          <button class="ag-tab" data-cat="tr">✍️ الانتقالات الرسمية</button>
          <button class="ag-tab" data-cat="eu">🏆 الدوريات الكبرى</button>
          <button class="ag-tab" data-cat="caf">🌍 أبطال إفريقيا وأوروبا والكونفدرالية</button>
          <button class="ag-tab" data-cat="vid">🎬 الأهداف والملخصات</button>
        </div>
      `;
      container.parentNode.insertBefore(tools, container);

      document.getElementById('ag-search-input').addEventListener('input', (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        renderDirectNews();
      });

      tools.querySelectorAll('.ag-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          tools.querySelectorAll('.ag-tab').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentCat = btn.getAttribute('data-cat');
          renderDirectNews();
        });
      });
    }

    const filtered = allArticles.filter(item => {
      const isArabic = /[\u0600-\u06FF]/.test(item.title);
      const matchCat = currentCat === 'all' || item.cat === currentCat;
      const matchSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery) || item.description.toLowerCase().includes(searchQuery);
      return isArabic && matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:20px;">جاري تحديث الأخبار العربية...</p>';
      return;
    }

    container.innerHTML = filtered.map(item => `
      <div class="news-card" style="background:#111827;border:1px solid #1f2937;border-radius:12px;padding:15px;margin-bottom:15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="background:#064e3b;color:#34d399;padding:4px 10px;border-radius:6px;font-size:12px;">📰 ${item.source}</span>
          <span style="color:#9ca3af;font-size:12px;">🕒 ${item.date}</span>
        </div>
        ${item.image ? `<img src="${item.image}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:8px;margin-bottom:10px;" onerror="this.style.display='none'">` : ''}
        <h3 style="color:#f8fafc;font-size:17px;margin:8px 0;line-height:1.5;">${item.title}</h3>
        <div class="ag-full-text">${item.description}</div>
        <a href="${YT + item.video_query}" target="_blank" class="ag-vid-btn">▶️ شاهد ملخص وأهداف اللقاء بالفيديو</a>
      </div>
    `).join('');
  }

  // 4. قسم مباريات البطولات القارية
  function injectContinentalMatches() {
    const target = document.getElementById('matches') || document.querySelector('.matches-section') || document.getElementById('ag-tools-bar');
    if (!target || document.getElementById('ag-continental-box')) return;

    const box = document.createElement('div');
    box.id = 'ag-continental-box';
    box.className = 'ag-matches-box';
    box.innerHTML = `
      <h3 style="color:#10b981;margin:0 0 12px 0;font-size:16px;">🌍 مواعيد ومواجهات البطولات القارية الكبرى</h3>
      <div class="ag-match-row"><span class="ag-comp-badge">دوري أبطال إفريقيا</span><span>مواجهات دور المجموعات والأدوار الإقصائية</span><span style="color:#fbbf24;">محدثة</span></div>
      <div class="ag-match-row"><span class="ag-comp-badge">كأس الكونفدرالية</span><span>مباريات الأندية العربية والإفريقية</span><span style="color:#fbbf24;">محدثة</span></div>
      <div class="ag-match-row"><span class="ag-comp-badge">دوري أبطال أوروبا</span><span>قمم مرحلة الدوري والأدوار الإقصائية</span><span style="color:#fbbf24;">محدثة</span></div>
    `;
    target.parentNode.insertBefore(box, target);
  }

  // 5. تشغيل الجلب الفوري من news.json
  fetch('news.json?t=' + Date.now())
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        allArticles = data;
        updateTopTicker(data);
        injectContinentalMatches();
        renderDirectNews();
      }
    })
    .catch(err => console.error('Error loading news:', err));
})();
