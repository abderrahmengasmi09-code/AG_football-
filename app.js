let news=[
  {c:'eu',l:'الدوريات الخمسة الكبرى',i:'🇪🇺⚽',t:'صراع مشتعل على صدارة البريميرليغ والليغا',d:'قمة مرتقبة تجمع كبار أوروبا وسط تقارب كبير في النقاط.',u:'#m'},
  {c:'tr',l:'الانتقالات واللاعبين',i:'✍️💼',t:'تحركات مبكرة للأندية الأوروبية لحسم صفقات النجوم',d:'تقارير تكشف عن مفاوضات متقدمة لضم أبرز المواهب.',u:'#n'},
  {c:'gl',l:'الأهداف والملخصات',i:'🎯🔥',t:'ملخص وأهداف مواجهات دوري أبطال أوروبا',d:'تألق لافت للمهاجمين وتسجيل أهداف حاسمة في الدقائق الأخيرة.',u:'#m'},
  {c:'af',l:'أبطال أفريقيا والكونفدرالية',i:'🌍🏆',t:'مواجهات نارية في دوري أبطال أفريقيا والكونفدرالية',d:'الأندية العربية والأفريقية ترفع شعار الفوز لحسم التأهل.',u:'#n'},
  {c:'as',l:'كأس آسيا للنخبة',i:'🌏⚡',t:'إثارة كبيرة في منافسات كأس آسيا للنخبة',d:'صراع قوي بين أندية القارة الآسيوية لخطف الصدارة.',u:'#n'}
];

function showN(cat,btn){
  if(btn){document.querySelectorAll('#n-tabs .btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active')}
  const list=cat==='all'?news:news.filter(x=>x.c===cat);
  document.getElementById('n-box').innerHTML=list.map(x=>`<div class="card"><div><div class="banner"><span class="pill">${x.l}</span>${x.i}</div><h3 style="font-size:.95rem;margin-bottom:.4rem">${x.t}</h3><p style="color:#94a3b8;font-size:.8rem">${x.d}</p></div><a href="${x.u}" target="_blank" style="color:#10b981;font-size:.8rem;font-weight:700;text-decoration:none;margin-top:.6rem;display:inline-block">اقرأ المزيد ←</a></div>`).join('');
}

async function getRSS(){
  try{
    const r=await fetch('https://rss2json.com);
    const d=await r.json();
    if(d.status==='ok'&&d.items){
      const live=d.items.slice(0,6).map(x=>{
        const tx=x.title+x.description;
        let c='eu',l='الكرة العالمية',i='⚽📰';
        if(tx.includes('أفريقيا')||tx.includes('الكونفدرالية')||tx.includes('الجزائر')){c='af';l='أفريقيا والكونفدرالية';i='🌍🏆'}
        else if(tx.includes('آسيا')||tx.includes('الهلال')||tx.includes('النصر')){c='as';l='كأس آسيا للنخبة';i='🌏⚡'}
        else if(tx.includes('انتقال')||tx.includes('صفقة')||tx.includes('لاعب')){c='tr';l='الانتقالات واللاعبين';i='✍️💼'}
        else if(tx.includes('هدف')||tx.includes('فوز')){c='gl';l='الأهداف';i='🎯🔥'}
        return{c,l,i,t:x.title,d:x.description.replace(/<[^>]*>?/gm,'').slice(0,90)+'...',u:x.link};
      });
      news=[...live,...news];
      document.getElementById('n-st').innerText='● تحديث تلقائي حي';
      showN('all');
    }
  }catch(e){}
}

const mFallback={
  en:[{l:'الدوري الإنجليزي',s:'مباشر',h:'ليفربول',a:'أرسنال',r:'2 - 2'},{l:'الدوري الإنجليزي',s:'انتهت',h:'مان سيتي',a:'تشيلسي',r:'3 - 1'}],
  es:[{l:'الدوري الإسباني',s:'22:00',h:'ريال مدريد',a:'برشلونة',r:'VS'},{l:'الدوري الإسباني',s:'انتهت',h:'أتلتيكو',a:'إشبيلية',r:'1 - 0'}],
  it:[{l:'الدوري الإيطالي',s:'21:45',h:'إنتر ميلان',a:'يوفنتوس',r:'VS'},{l:'الدوري الإيطالي',s:'انتهت',h:'ميلان',a:'نابولي',r:'2 - 1'}],
  de:[{l:'الدوري الألماني',s:'19:30',h:'بايرن ميونخ',a:'دورتموند',r:'VS'},{l:'الدوري الألماني',s:'انتهت',h:'ليفركوزن',a:'لايبزيغ',r:'2 - 0'}],
  fr:[{l:'الدوري الفرنسي',s:'22:00',h:'باريس سان جيرمان',a:'مارسيليا',r:'VS'},{l:'الدوري الفرنسي',s:'انتهت',h:'موناكو',a:'ليون',r:'1 - 1'}]
};

async function showM(lg,btn){
  if(btn){btn.parentElement.querySelectorAll('.btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active')}
  const box=document.getElementById('m-box');
  try{
    const r=await fetch(`https://githubusercontent.com{lg}.1.json`);
    const d=await r.json();
    const ms=d.matches.slice(-4).reverse();
    document.getElementById('m-st').innerText='● نتائج حية';
    box.innerHTML=ms.map(m=>`<div class="card"><div class="m-top"><span>${d.name}</span><span>${m.date}</span></div><div class="teams"><span>${m.team1}</span><span class="score">${m.score&&m.score.ft?m.score.ft[0]+' - '+m.score.ft[1]:'قريباً'}</span><span>${m.team2}</span></div></div>`).join('');
  }catch(e){
    box.innerHTML=mFallback[lg].map(x=>`<div class="card"><div class="m-top"><span>${x.l}</span><span>${x.s}</span></div><div class="teams"><span>${x.h}</span><span class="score">${x.r}</span><span>${x.a}</span></div></div>`).join('');
  }
}

document.getElementById('s-box').innerHTML=[
  {p:1,t:'ليفربول',l:'الإنجليزي',pt:67},{p:1,t:'ريال مدريد',l:'الإسباني',pt:66},{p:1,t:'إنتر ميلان',l:'الإيطالي',pt:65},{p:1,t:'بايرن ميونخ',l:'الألماني',pt:64},{p:1,t:'باريس',l:'الفرنسي',pt:63}
].map(x=>`<tr><td>${x.p}</td><td style="text-align:right;font-weight:700">${x.t}</td><td style="color:#94a3b8">${x.l}</td><td style="color:#10b981;font-weight:700">${x.pt}</td></tr>`).join('');

showN('all');getRSS();showM('en');
