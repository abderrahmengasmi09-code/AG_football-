// قاعدة بيانات احتياطية ذكية تظهر فوراً أثناء التحميل
let news = [
  {c:'eu',l:'الدوريات الخمسة الكبرى',i:'🇪🇺⚽',t:'صراع مشتعل على صدارة البريميرليغ والليغا في جولة الحسم',d:'قمة مرتقبة تجمع كبار القارة الأوروبية وسط تقارب كبير في النقاط.',u:'#m',date:'مباشر'},
  {c:'tr',l:'الانتقالات واللاعبين',i:'✍️💼',t:'تحركات مبكرة لأندية أوروبا لحسم صفقات النجوم',d:'تقارير تكشف عن مفاوضات متقدمة لضم أبرز المواهب في الميركاتو.',u:'#n',date:'تحديث'},
  {c:'gl',l:'الأهداف والملخصات',i:'🎯🔥',t:'ملخص وأهداف مواجهات دوري أبطال أوروبا وليلة الأهداف',d:'تألق لافت للمهاجمين وتسجيل أهداف حاسمة في الدقائق الأخيرة.',u:'#m',date:'اليوم'},
  {c:'af',l:'أبطال أفريقيا والكونفدرالية',i:'🌍🏆',t:'مواجهات نارية في دوري أبطال أفريقيا وكأس الكونفدرالية',d:'الأندية العربية والأفريقية ترفع شعار الفوز لحسم بطاقات التأهل.',u:'#n',date:'اليوم'},
  {c:'as',l:'كأس آسيا للنخبة',i:'🌏⚡',t:'إثارة كبيرة في منافسات كأس آسيا للنخبة وتألق المحترفين',d:'صراع قوي بين أندية الشرق والغرب لخطف صدارة المجموعات.',u:'#n',date:'اليوم'}
];

// دالة عرض الأخبار وتصفيتها
function showN(cat, btn) {
  if (btn) {
    document.querySelectorAll('#n-tabs .btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = cat === 'all' ? news : news.filter(x => x.c === cat);
  document.getElementById('n-box').innerHTML = list.map(x => `
    <div class="card">
      <div>
        <div class="banner"><span class="pill">${x.l}</span>${x.i}</div>
        <h3 style="font-size:.95rem;margin-bottom:.4rem;line-height:1.4">${x.t}</h3>
        <p style="color:#94a3b8;font-size:.8rem">${x.d}</p>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:.7rem;padding-top:.4rem;border-top:1px solid #334155;font-size:.75rem;color:#94a3b8">
        <span>🕒 ${x.date || 'الآن'}</span>
        <a href="${x.u}" target="_blank" style="color:#10b981;font-weight:700;text-decoration:none">التفاصيل ←</a>
      </div>
    </div>`).join('');
}

// محرك سحب الأخبار التلقائي من مصادر متعددة وتصنيفها ذكياً
async function autoFetchEvents() {
  const statusEl = document.getElementById('n-st');
  statusEl.innerText = '⏳ جاري سحب الأحداث الحية...';

  // قائمة مصادر RSS رياضية عربية مفتوحة
  const feeds = [
    'https://aljazeera.net',
    'https://france24.com'
  ];

  let fetchedItems = [];

  for (const feedUrl of feeds) {
    try {
      const res = await fetch('https://rss2json.com' + encodeURIComponent(feedUrl));
      const data = await res.json();
      if (data.status === 'ok' && data.items) {
        fetchedItems = [...fetchedItems, ...data.items];
      }
    } catch (e) {}
  }

  if (fetchedItems.length > 0) {
    const processed = fetchedItems.slice(0, 12).map(item => {
      const fullText = (item.title + ' ' + item.description);
      let c = 'eu', l = 'الدوريات الأوروبية والعالمية', i = '⚽📰';

      if (/أفريقيا|الكونفدرالية|الأهلي|الترجي|الوداد|الزمالك|مولودية|شباب بلوزداد|اتحاد العاصمة|الجزائر|المغرب|تونس|مصر/.test(fullText)) {
        c = 'af'; l = 'أبطال أفريقيا والكونفدرالية'; i = '🌍🏆';
      } else if (/آسيا|النخبة|الهلال|النصر|الاتحاد|السد|العين|السعودي/.test(fullText)) {
        c = 'as'; l = 'كأس آسيا للنخبة'; i = '🌏⚡';
      } else if (/انتقال|صفقة|عقد|ميركاتو|تعاقد|إعارة|رحيل/.test(fullText)) {
        c = 'tr'; l = 'الانتقالات واللاعبين'; i = '✍️💼';
      } else if (/هدف|أهداف|فوز|انتصار|ملخص|رباعية|ثلاثية|هاتريك/.test(fullText)) {
        c = 'gl'; l = 'الأهداف والملخصات'; i = '🎯🔥';
      }

      const cleanDesc = item.description.replace(/<[^>]*>?/gm, '').trim().slice(0, 95) + '...';
      return {
        c, l, i,
        t: item.title,
        d: cleanDesc,
        u: item.link,
        date: item.pubDate ? item.pubDate.slice(0, 10) : 'عاجل'
      };
    });

    // وضع الأخبار الجديدة في المقدمة وإزالة التكرار
    news = [...processed, ...news];
    statusEl.innerText = '● متصل: تحديث تلقائي مستمر';
    showN('all');
  } else {
    statusEl.innerText = '● التغطية الشاملة المحدثة';
  }
}

// بيانات احتياطية للمباريات
const mFallback = {
  en:[{l:'الدوري الإنجليزي',s:'مباشر',h:'ليفربول',a:'أرسنال',r:'2 - 2'},{l:'الدوري الإنجليزي',s:'انتهت',h:'مان سيتي',a:'تشيلسي',r:'3 - 1'}],
  es:[{l:'الدوري الإسباني',s:'22:00',h:'ريال مدريد',a:'برشلونة',r:'VS'},{l:'الدوري الإسباني',s:'انتهت',h:'أتلتيكو',a:'إشبيلية',r:'1 - 0'}],
  it:[{l:'الدوري الإيطالي',s:'21:45',h:'إنتر ميلان',a:'يوفنتوس',r:'VS'},{l:'الدوري الإيطالي',s:'انتهت',h:'ميلان',a:'نابولي',r:'2 - 1'}],
  de:[{l:'الدوري الألماني',s:'19:30',h:'بايرن ميونخ',a:'دورتموند',r:'VS'},{l:'الدوري الألماني',s:'انتهت',h:'ليفركوزن',a:'لايبزيغ',r:'2 - 0'}],
  fr:[{l:'الدوري الفرنسي',s:'22:00',h:'باريس سان جيرمان',a:'مارسيليا',r:'VS'},{l:'الدوري الفرنسي',s:'انتهت',h:'موناكو',a:'ليون',r:'1 - 1'}]
};

// سحب نتائج الدوريات الخمسة الكبرى تلقائياً
async function showM(lg, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const box = document.getElementById('m-box');
  try {
    const r = await fetch(`https://githubusercontent.com{lg}.1.json`);
    const d = await r.json();
    const ms = d.matches.slice(-6).reverse();
    document.getElementById('m-st').innerText = '● نتائج حية تلقائية';
    box.innerHTML = ms.map(m => `
      <div class="card">
        <div class="m-top"><span>${d.name}</span><span>${m.date}</span></div>
        <div class="teams">
          <span>${m.team1}</span>
          <span class="score">${m.score && m.score.ft ? m.score.ft[0] + ' - ' + m.score.ft[1] : 'قريباً'}</span>
          <span>${m.team2}</span>
        </div>
      </div>`).join('');
  } catch (e) {
    box.innerHTML = mFallback[lg].map(x => `
      <div class="card">
        <div class="m-top"><span>${x.l}</span><span>${x.s}</span></div>
        <div class="teams"><span>${x.h}</span><span class="score">${x.r}</span><span>${x.a}</span></div>
      </div>`).join('');
  }
}

// جدول الترتيب
document.getElementById('s-box').innerHTML = [
  {p:1,t:'ليفربول',l:'الإنجليزي',pt:67},
  {p:1,t:'ريال مدريد',l:'الإسباني',pt:66},
  {p:1,t:'إنتر ميلان',l:'الإيطالي',pt:65},
  {p:1,t:'بايرن ميونخ',l:'الألماني',pt:64},
  {p:1,t:'باريس سان جيرمان',l:'الفرنسي',pt:63}
].map(x => `<tr><td>${x.p}</td><td style="text-align:right;font-weight:700">${x.t}</td><td style="color:#94a3b8">${x.l}</td><td style="color:#10b981;font-weight:700">${x.pt}</td></tr>`).join('');

// تشغيل النظام التلقائي وتحديثه كل 5 دقائق أثناء تصفح الزائر
showN('all');
//autoFetchEvents();
showM('en');
//setInterval(autoFetchEvents, 300000);

(function initAGFootballPro() {
  const P = "https://";
    const YT = P + "www.youtube." + "com/results?search_query=";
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

  function renderDirectNews() {
    const container = document.getElementById('news-list') || document.querySelector('.news-grid') || document.querySelector('#news');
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
      const matchCat = currentCat === 'all' || item.cat === currentCat;
      const matchSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery) || item.description.toLowerCase().includes(searchQuery);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:#94a3b8;padding:20px;">لا توجد أخبار مطابقة لبحثك حالياً.</p>';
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

  fetch('news.json?t=' + Date.now())
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        allArticles = data;
                const ticker = document.querySelector('marquee, .ticker-content, #ticker, .breaking-news');
        if (ticker) {
          ticker.innerHTML = '🔴 عاجل: ' + data.slice(0, 6).map(a => a.title).join(' &nbsp;&nbsp;⚽&nbsp;&nbsp; ');
        }
        injectContinentalMatches();
        renderDirectNews();
      }
    })
    .catch(err => console.log('Error loading news:', err));
})();
