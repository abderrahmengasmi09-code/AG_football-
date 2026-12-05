const P = "https://";
const YT = P + "www.youtube." + "com/results?search_query=";

let allArticles = [];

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
    { comp: "الدوري الإيطالي", t1: "إنتر ميلان", t2: "يوفنتوس", time: "21:45", status: "ديربي إيطاليا" }
  ],
  de: [
    { comp: "الدوري الألماني", t1: "بايرن ميونخ", t2: "بوروسيا دورتموند", time: "19:30", status: "الكلاسيكير" }
  ],
  fr: [
    { comp: "الدوري الفرنسي", t1: "باريس سان جيرمان", t2: "مارسيليا", time: "21:45", status: "لو كلاسيك" }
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

const agStyle = document.createElement('style');
agStyle.textContent = ".ag-ticker-wrap{display:flex;align-items:center;overflow:hidden;white-space:nowrap;width:100%;gap:10px}.ag-ticker-badge{background:#dc2626;color:#fff;padding:4px 10px;border-radius:6px;font-weight:bold;font-size:.8rem;flex-shrink:0;z-index:2}.ag-ticker-track{display:inline-block;padding-right:100%;animation:ag-scroll-rtl 32s linear infinite;font-weight:bold;font-size:.9rem;color:#fff}.ag-ticker-wrap:hover .ag-ticker-track{animation-play-state:paused}@keyframes ag-scroll-rtl{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}.ag-hot-btn{display:block;background:linear-gradient(135deg,#ef4444 0%,#b91c1c 100%);color:#fff;text-align:center;padding:.75rem 1rem;border-radius:10px;text-decoration:none;font-size:.88rem;font-weight:bold;margin-top:auto;box-shadow:0 4px 15px rgba(239,68,68,.4);border:1px solid rgba(255,255,255,.2)}";
document.head.appendChild(agStyle);
window.showN = function() {
  const box = document.getElementById('n-box');
  if (!box) return;

  const filtered = allArticles.filter(item => /[\u0600-\u06FF]/.test(item.title));

  if (filtered.length === 0) {
    box.innerHTML = '<div class="card" style="text-align:center;color:#94a3b8;padding:1.5rem;">جاري جلب أحدث أخبار كرة القدم من beIN SPORTS...</div>';
    return;
  }

  box.innerHTML = filtered.map(item => `
    <div class="card" style="padding:1rem;display:flex;flex-direction:column;gap:.65rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:.75rem;color:#94a3b8;">
        <span style="background:#3b0764;color:#e9d5ff;padding:3px 10px;border-radius:6px;font-weight:bold;">📺 beIN SPORTS</span>
        <span>🕒 ${item.date}</span>
      </div>
      ${item.image ? `<img src="${item.image}" alt="${item.title}" style="width:100%;height:195px;object-fit:cover;border-radius:10px;border:1px solid #1e293b;" onerror="this.src='madrid.jpg'">` : ''}
      <h3 style="font-size:1.05rem;color:#f8fafc;line-height:1.5;">${item.title}</h3>
      <p style="font-size:.88rem;color:#cbd5e1;line-height:1.7;background:#0f172a;padding:.8rem;border-radius:8px;border-right:3px solid #9333ea;">
        ${item.description}
      </p>
      <a href="${YT + item.video_query}" target="_blank" class="ag-hot-btn">
        ${item.btn_label || '⚡🎬 حصرياً! شاهد تفاصيل ولقطات الخبر بالفيديو الآن 🔥⚽'}
      </a>
    </div>
  `).join('');
};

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

function setupCleanNewsSection() {
  const nTitle = document.getElementById('n');
  if (nTitle) {
    nTitle.innerHTML = '<h2>⚽ أخبار كرة القدم</h2><span class="badge" style="background:#581c87;color:#f3e8ff;">beIN SPORTS مباشر</span>';
  }

  const tabs = document.getElementById('n-tabs');
  if (tabs) {
    tabs.remove();
  }

  document.querySelectorAll('nav a, header a').forEach(link => {
    if (link.textContent.trim() === 'الأخبار') {
      link.setAttribute('href', '#n');
      link.onclick = function(e) {
        e.preventDefault();
        const target = document.getElementById('n');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        showN();
      };
    }
  });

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
    sTabs.innerHTML = '<button class="btn active" onclick="showS(\'clubs\', this)">🛡️ ترتيب الدوريات للأندية</button><button class="btn" onclick="showS(\'fifa\', this)">🌐 الترتيب العالمي للمنتخبات (FIFA)</button>';
    sTitle.parentNode.insertBefore(sTabs, sTitle.nextSibling);
  }
}

function startSite() {
  setupCleanNewsSection();
  showM('en');
  showS('clubs');

  fetch('news.json?t=' + Date.now())
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        allArticles = data;

        const ticker = document.querySelector('.ticker');
        if (ticker) {
          const latestHeadlines = data
            .filter(a => /[\u0600-\u06FF]/.test(a.title))
            .slice(0, 8)
            .map(a => '🔥 ' + a.title)
            .join('   ⚽   ');
          if (latestHeadlines) {
            ticker.innerHTML = '<div class="ag-ticker-wrap"><span class="ag-ticker-badge">🔴 أحدث الأخبار</span><div class="ag-ticker-track">' + latestHeadlines + '</div></div>';
          }
        }

        showN();
      }
    })
    .catch(err => console.error('Error:', err));
}

startSite();
