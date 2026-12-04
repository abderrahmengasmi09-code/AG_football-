const P = "https://";
const YT = P + "www.youtube." + "com/results?search_query=";

let allArticles = [];
let currentFilter = 'all';
let currentSearch = '';

// 1. بيانات المباريات (الدوريات الكبرى + البطولات القارية + الكؤوس الأوروبية والمحلية)
const matchesData = {
  en: [
    { comp: "الدوري الإنجليزي الممتاز", t1: "ليفربول", t2: "مانشستر سيتي", time: "20:30", status: "قمة الجولة" },
    { comp: "كأس الاتحاد الإنجليزي", t1: "آرسنال", t2: "مانشستر يونايتد", time: "19:00", status: "كأس إنجلترا" }
  ],
  es: [
    { comp: "الدوري الإسباني", t1: "ريال مدريد", t2: "برشلونة", time: "22:00", status: "الكلاسيكو" },
    { comp: "كأس ملك إسبانيا", t1: "أتلتيكو مدريد", t2: "أتلتيك بيلباو", time: "21:30", status: "كأس الملك" }
  ],
  it: [
    { comp: "الدوري الإيطالي", t1: "إنتر ميلان", t2: "يوفنتوس", time: "21:45", status: "ديربي إيطاليا" },
    { comp: "الدوري الإيطالي", t1: "ميلان", t2: "نابولي", time: "19:00", status: "قمة" }
  ],
  de: [
    { comp: "الدوري الألماني", t1: "بايرن ميونخ", t2: "بوروسيا دورتموند", time: "19:30", status: "الكلاسيكير" }
  ],
  fr: [
    { comp: "الدوري الفرنسي", t1: "باريس سان جيرمان", t2: "مارسيليا", time: "21:45", status: "لو كلاسيك" },
    { comp: "كأس فرنسا", t1: "موناكو", t2: "ليل", time: "20:00", status: "كأس فرنسا" }
  ],
  cups: [
    { comp: "كأس الاتحاد الإنجليزي", t1: "مواجهات الأدوار الإقصائية", t2: "أندية إنجلترا", time: "محدث", status: "رسمي" },
    { comp: "كأس ملك إسبانيا", t1: "مواجهات الأدوار الإقصائية", t2: "أندية إسبانيا", time: "محدث", status: "رسمي" },
    { comp: "كأس فرنسا", t1: "مواجهات الأدوار الإقصائية", t2: "أندية فرنسا", time: "محدث", status: "رسمي" }
  ],
  uefa: [
    { comp: "دوري أبطال أوروبا", t1: "قمم مرحلة الدوري", t2: "كبار أوروبا", time: "22:00", status: "أبطال أوروبا" },
    { comp: "الدوري الأوروبي (كأس الاتحاد)", t1: "مواجهات البطولة", t2: "أندية أوروبا", time: "20:45", status: "يوروبا ليغ" },
    { comp: "دوري المؤتمر الأوروبي", t1: "مواجهات البطولة", t2: "أندية أوروبا", time: "19:45", status: "المؤتمر" }
  ],
  caf: [
    { comp: "دوري أبطال إفريقيا", t1: "مواجهات دور المجموعات", t2: "الأندية العربية والإفريقية", time: "محدث", status: "أبطال إفريقيا" },
    { comp: "كأس الكونفدرالية الإفريقية", t1: "مباريات البطولة", t2: "الأدوار الإقصائية", time: "محدث", status: "الكونفدرالية" }
  ]
};

// 2. بيانات الترتيب (ترتيب الدوريات للأندية + الترتيب العالمي للمنتخبات FIFA)
const standingsTabs = {
  clubs: [
    { rank: "1", team: "ليفربول / آرسنال", info: "الدوري الإنجليزي الممتاز", pts: "الصدارة" },
    { rank: "1", team: "برشلونة / ريال مدريد", info: "الدوري الإسباني (الليغا)", pts: "الصدارة" },
    { rank: "1", team: "إنتر ميلان / نابولي", info: "الدوري الإيطالي (سيري آ)", pts: "الصدارة" },
    { rank: "1", team: "بايرن ميونخ / ليفركوزن", info: "الدوري الألماني (بوندسليغا)", pts: "الصدارة" },
    { rank: "1", team: "باريس سان جيرمان / موناكو", info: "الدوري الفرنسي (ليغ 1)", pts: "الصدارة" }
  ],
  fifa: [
    { rank: "1", team: "🇦🇷 الأرجنتين", info: "أمريكا الجنوبية (CONMEBOL)", pts: "الأول عالمياً" },
    { rank: "2", team: "🇫🇷 فرنسا", info: "أوروبا (UEFA)", pts: "الثاني عالمياً" },
    { rank: "3", team: "🇪🇸 إسبانيا", info: "أوروبا (UEFA)", pts: "الثالث عالمياً" },
    { rank: "4", team: "🏴󠁧󠁢󠁥󠁮󠁧󠁿 إنجلترا", info: "أوروبا (UEFA)", pts: "الرابع عالمياً" },
    { rank: "5", team: "🇧🇷 البرازيل", info: "أمريكا الجنوبية (CONMEBOL)", pts: "الخامس عالمياً" },
    { rank: "🇲🇦", team: "المغرب (الأول عربياً وإفريقياً)", info: "إفريقيا (CAF)", pts: "صدارة العرب" },
    { rank: "🇪🇬", team: "مصر", info: "إفريقيا (CAF)", pts: "نخبة إفريقيا" },
    { rank: "🇩🇿", team: "الجزائر", info: "إفريقيا (CAF)", pts: "نخبة إفريقيا" },
    { rank: "🇹🇳", team: "تونس", info: "إفريقيا (CAF)", pts: "نخبة إفريقيا" },
    { rank: "🇸🇦", team: "السعودية", info: "آسيا (AFC)", pts: "نخبة آسيا" }
  ]
};

// 3. عرض الأخبار مباشرة بالعربية بدون زر "التفاصيل"
window.showN = function(cat, btn) {
  currentFilter = cat || 'all';
  if (btn) {
    document.querySelectorAll('#n-tabs .btn, .ag-extra-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  const box = document.getElementById('n-box');
  if (!box) return;

  const filtered = allArticles.filter(item => {
    const isArabic = /[\u0600-\u06FF]/.test(item.title);
    if (!isArabic) return false;

    const matchSearch = !currentSearch ||
      item.title.toLowerCase().includes(currentSearch) ||
      item.description.toLowerCase().includes(currentSearch);
    if (!matchSearch) return false;

    if (currentFilter === 'all') return true;
    if (currentFilter === 'gl') return item.cat === 'vid' || /هدف|أهداف|ملخص|لقطات/.test(item.title);
    if (currentFilter === 'tr') return item.cat === 'tr' || /انتقال|صفقة|مفاوضات|رسميا/.test(item.title);
    if (currentFilter === 'arab') return item.cat === 'arab' || /صلاح|محرز|حكيمي|مرموش|بن رحمة|دياز/.test(item.title);
    if (currentFilter === 'cups') return item.cat === 'cups' || /كأس الاتحاد|كأس الملك|كأس فرنسا|الدوري الأوروبي|المؤتمر/.test(item.title);
    if (currentFilter === 'af') return item.cat === 'caf' || /إفريقيا|الكونفدرالية|أبطال أوروبا/.test(item.title);
    return item.cat === currentFilter;
  });

  if (filtered.length === 0) {
    box.innerHTML = '<div class="card" style="text-align:center;color:#94a3b8;padding:1.5rem;">جاري تحديث أخبار هذا القسم...</div>';
    return;
  }

  box.innerHTML = filtered.map(item => `
    <div class="card" style="padding:1rem;display:flex;flex-direction:column;gap:.6rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:.75rem;color:#94a3b8;">
        <span style="background:#064e3b;color:#34d399;padding:2px 8px;border-radius:6px;font-weight:bold;">📰 ${item.source}</span>
        <span>🕒 ${item.date}</span>
      </div>
      ${item.image ? `<img src="${item.image}" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:8px;" onerror="this.style.display='none'">` : ''}
      <h3 style="font-size:1rem;color:#f8fafc;line-height:1.5;">${item.title}</h3>
      <p style="font-size:.88rem;color:#cbd5e1;line-height:1.7;background:#0f172a;padding:.8rem;border-radius:8px;border-right:3px solid #10b981;">
        ${item.description}
      </p>
      <a href="${YT + item.video_query}" target="_blank" style="background:#ef4444;color:#fff;text-align:center;padding:.5rem;border-radius:8px;text-decoration:none;font-size:.82rem;font-weight:bold;margin-top:auto;">
        ▶️ شاهد الأهداف واللقطات بالفيديو
      </a>
    </div>
  `).join('');
};

// 4. عرض المباريات
window.showM = function(league, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const box = document.getElementById('m-box');
  if (!box) return;

  const list = matchesData[league] || matchesData.en;
  box.innerHTML = list.map(m => `
    <div class="card" style="padding:1rem;">
      <div class="m-top" style="font-size:.75rem;color:#10b981;margin-bottom:.6rem;">
        <span>🏆 ${m.comp}</span>
        <span style="background:#064e3b;padding:2px 8px;border-radius:6px;">${m.status}</span>
      </div>
      <div class="teams" style="align-items:center;font-weight:bold;font-size:.95rem;">
        <span>${m.t1}</span>
        <span class="score">${m.time}</span>
        <span>${m.t2}</span>
      </div>
    </div>
  `).join('');
};

// 5. عرض جدول الترتيب (الأندية + الترتيب العالمي للمنتخبات)
window.showS = function(type, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const tbody = document.querySelector('#s + .card tbody') || document.querySelector('table tbody');
  if (!tbody) return;
  const rows = standingsTabs[type] || standingsTabs.clubs;
  tbody.innerHTML = rows.map(s => `
    <tr>
      <td style="color:#10b981;font-weight:bold;">${s.rank}</td>
      <td style="font-weight:bold;">${s.team}</td>
      <td style="color:#94a3b8;">${s.info}</td>
      <td style="color:#fbbf24;font-weight:bold;">${s.pts}</td>
    </tr>
  `).join('');
};

// 6. حقن الأزرار الإضافية وشريط البحث
function enhanceUI() {
  const tabs = document.getElementById('n-tabs');
  if (tabs && !document.getElementById('ag-arab-btn')) {
    const arabBtn = document.createElement('button');
    arabBtn.id = 'ag-arab-btn';
    arabBtn.className = 'btn ag-extra-btn';
    arabBtn.textContent = '🌟 المحترفين العرب';
    arabBtn.onclick = function() { showN('arab', this); };
    tabs.insertBefore(arabBtn, tabs.children[1]);

    const cupsBtn = document.createElement('button');
    cupsBtn.className = 'btn ag-extra-btn';
    cupsBtn.textContent = '🏆 الكؤوس واليوروبا ليغ والمؤتمر';
    cupsBtn.onclick = function() { showN('cups', this); };
    tabs.appendChild(cupsBtn);

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = '🔍 ابحث عن لاعب عربي، كأس الملك، الاتحاد الإنجليزي، الدوري الأوروبي...';
    searchInput.style.cssText = 'width:100%;padding:.75rem 1rem;margin-bottom:1rem;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:.9rem;';
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim().toLowerCase();
      showN(currentFilter);
    });
    tabs.parentNode.insertBefore(searchInput, tabs);
  }

  // إضافة أزرار الكؤوس المحلية والبطولات الأوروبية والإفريقية لقسم المباريات
  const mTabs = document.querySelector('#m + .tabs');
  if (mTabs && !document.getElementById('ag-cups-m-btn')) {
    const cupsMBtn = document.createElement('button');
    cupsMBtn.id = 'ag-cups-m-btn';
    cupsMBtn.className = 'btn';
    cupsMBtn.textContent = '🏆 الكؤوس (إنجلترا/إسبانيا/فرنسا)';
    cupsMBtn.onclick = function() { showM('cups', this); };
    mTabs.appendChild(cupsMBtn);

    const uefaMBtn = document.createElement('button');
    uefaMBtn.className = 'btn';
    uefaMBtn.textContent = '🇪🇺 أبطال أوروبا واليوروبا والمؤتمر';
    uefaMBtn.onclick = function() { showM('uefa', this); };
    mTabs.appendChild(uefaMBtn);

    const cafMBtn = document.createElement('button');
    cafMBtn.className = 'btn';
    cafMBtn.textContent = '🌍 أبطال إفريقيا والكونفدرالية';
    cafMBtn.onclick = function() { showM('caf', this); };
    mTabs.appendChild(cafMBtn);
  }

  const sTitle = document.getElementById('s');
  if (sTitle && !document.getElementById('ag-s-tabs')) {
    const sTabs = document.createElement('div');
    sTabs.id = 'ag-s-tabs';
    sTabs.className = 'tabs';
    sTabs.innerHTML = `
      <button class="btn active" onclick="showS('clubs', this)">🛡️ ترتيب الدوريات للأندية</button>
      <button class="btn" onclick="showS('fifa', this)">🌐 الترتيب العالمي للمنتخبات (FIFA)</button>
    `;
    sTitle.parentNode.insertBefore(sTabs, sTitle.nextSibling);
  }
}

// 7. تشغيل الموقع وتحديث الشريط العلوي بالعربية
function startSite() {
  enhanceUI();
  showM('en');
  showS('clubs');

  fetch('news.json?t=' + Date.now())
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        allArticles = data;

        const ticker = document.querySelector('.ticker');
        if (ticker) {
          const headlines = data
            .filter(a => /[\u0600-\u06FF]/.test(a.title))
            .slice(0, 6)
            .map(a => a.title)
            .join('  ⚽  ');
          if (headlines) {
            ticker.innerHTML = `<span class="badge">عاجل</span> <marquee direction="right" scrollamount="5" style="vertical-align:middle;width:85%;">${headlines}</marquee>`;
          }
        }

        showN('all');
      }
    })
    .catch(err => console.error('Error:', err));
}

startSite();
