import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import json
import html
import re
from datetime import datetime, timezone
from email.utils import format_datetime

P = "https://"
G_RSS = P + "news.google." + "com/rss/search?q="
IMG_SEARCH = P + "www.bing." + "com/images/search?q="

SOURCES = [
    {
        "name": "beIN SPORTS | أخبار كرة القدم",
        "url": G_RSS + urllib.parse.quote("site:beinsports.com كرة القدم") + "&hl=ar&gl=EG&ceid=EG:ar"
    },
    {
        "name": "beIN SPORTS | اللاعبين والمدربين",
        "url": G_RSS + urllib.parse.quote("site:beinsports.com لاعب OR مدرب OR تصريحات") + "&hl=ar&gl=EG&ceid=EG:ar"
    },
    {
        "name": "beIN SPORTS | الأندية والمنتخبات",
        "url": G_RSS + urllib.parse.quote("site:beinsports.com نادي OR منتخب OR بطولة") + "&hl=ar&gl=EG&ceid=EG:ar"
    },
    {
        "name": "beIN SPORTS | الانتقالات الرسمية",
        "url": G_RSS + urllib.parse.quote("site:beinsports.com انتقالات OR صفقة OR رسميا") + "&hl=ar&gl=EG&ceid=EG:ar"
    },
    {
        "name": "beIN SPORTS | أهداف وملخصات",
        "url": G_RSS + urllib.parse.quote("site:beinsports.com أهداف OR هدف OR ملخص") + "&hl=ar&gl=EG&ceid=EG:ar"
    }
]

SITE_URL = P + "abderrahmengasmi09-code.github.io/AG_football-/"
SPORT_FALLBACK = P + "https://unsplash.com"

def is_arabic(text):
    return bool(re.search(r'[\u0600-\u06FF]', text or ""))

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def get_authentic_sport_photo(title, used_images, headers):
    # جلب صور رياضية حقيقية فقط من مواقع كرة القدم الموثوقة
    try:
        clean_q = re.sub(r'[^\w\s\u0600-\u06FF]', ' ', title)
        words = " ".join(clean_q.split()[:6])
        query = urllib.parse.quote(words + " كرة قدم beIN SPORTS")
        url = IMG_SEARCH + query + "&qft=+filterui:photo-photo+filterui:imagesize-large&first=1"
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as res:
            page = res.read().decode('utf-8', errors='ignore')
            imgs = re.findall(r'murl&quot;:&quot;(https?://[^&]+?\.(?:jpg|jpeg|webp))', page, re.I)
            trusted_sports = [
                "beinsports", "kooora", "filgoal", "yallakora", "goal.com",
                "winwin", "skynewsarabia", "aljazeera", "alarabiya", "fifa",
                "uefa", "cafonline", "espn", "skysports", "bbc", "marca", "as.com"
            ]
            for img in imgs:
                low = img.lower()
                if img not in used_images and any(site in low for site in trusted_sports):
                    used_images.add(img)
                    return img
    except Exception:
        pass
    return ""

def get_exciting_button(title):
    if any(w in title for w in ["هدف", "أهداف", "ملخص", "مباراة", "فوز", "تعادل", "هزيمة", "دوري", "كأس"]):
        return "🔥⚽ لا تفوّت الإثارة! شاهد ملخص وأهداف المباراة الآن 🎬✨"
    if any(w in title for w in ["تصريح", "تصريحات", "مؤتمر", "مدرب", "يؤكد", "يكشف", "رسالة"]):
        return "🎙️🔥 تصريحات نارية! شاهد اللقاء الكامل بالفيديو الآن 👀🎥"
    if any(w in title for w in ["إصابة", "عملية", "جراحة", "غياب", "فحوصات", "تعافي"]):
        return "🚨🏥 آخر التطورات! شاهد تفاصيل الحالة بالفيديو الآن 📹⚡"
    if any(w in title for w in ["انتقال", "صفقة", "رسميا", "تعاقد", "مفاوضات", "رحيل"]):
        return "✍️💣 صفقة الموسم! شاهد كواليس وتفاصيل الانتقال بالفيديو 🔥🎬"
    return "⚡🎬 حصرياً! شاهد تفاصيل ولقطات الخبر بالفيديو الآن 🔥⚽"

def fetch_articles():
    articles = []
    seen_titles = set()
    used_images = set()
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    
    for src in SOURCES:
        try:
            req = urllib.request.Request(src["url"], headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:4]:
                    raw_title = clean_text(item.findtext('title'))
                    title = re.sub(r'\s*-\s*beIN SPORTS.*$', '', raw_title).strip()
                    
                    if not is_arabic(title) or len(title) < 15 or title in ["الرئيسية", "كرة القدم", "أخبار"]:
                        continue
                    if title in seen_titles:
                        continue
                    seen_titles.add(title)
                    
                    desc = clean_text(item.findtext('description'))
                    if len(desc) < 25 or title in desc:
                        desc = f"تغطية حصرية من شبكة beIN SPORTS: {title}. تابعوا كافة التفاصيل والصور ولقطات اللقاء مباشرة على موقع AG_football."
                    
                    img_url = get_authentic_sport_photo(title, used_images, headers)
                    yt_search = urllib.parse.quote("beIN SPORTS " + title)
                    
                    articles.append({
                        "source": "beIN SPORTS",
                        "title": title,
                        "description": desc,
                        "image": img_url,
                        "btn_label": get_exciting_button(title),
                        "video_query": yt_search,
                        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                    })
        except Exception as e:
            print(f"Error fetching {src['name']}: {e}")
            
    return articles[:16]

def update_files(articles):
    if not articles:
        return

    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(articles, f, ensure_ascii=False, indent=2)

    now_rfc = format_datetime(datetime.now(timezone.utc))
    rss_items = ""
    social_items = [a for a in articles if not ("ملخص" in a['title'] and "هدف" not in a['title'] and "أهداف" not in a['title'])]
    
    for art in social_items[:3]:
        safe_title = html.escape(art['title'])
        short_title = art['title'][:105]
        status_text = html.escape(f"🚨 {short_title} ⚽🔥\n📺 المصدر: beIN SPORTS\n\n#beINSPORTS #كرة_القدم #AG_football")
        safe_img = html.escape(art['image'] if art['image'] else SPORT_FALLBACK)
        guid = f"{SITE_URL}#bein_{abs(hash(art['title']))}"
        
        rss_items += f"""
  <item>
    <title>{safe_title}</title>
    <link>{SITE_URL}</link>
    <description>{status_text}</description>
    <pubDate>{now_rfc}</pubDate>
    <enclosure url="{safe_img}" type="image/jpeg" />
    <guid>{guid}</guid>
  </item>"""

    rss_content = f"""<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:media="http://yahoo.com">
<channel>
  <title>AG_football | أخبار كرة القدم - beIN SPORTS</title>
  <link>{SITE_URL}</link>
  <description>تغطية لحظية شاملة لكل ما تنشره شبكة beIN SPORTS في كرة القدم</description>{rss_items}
</channel>
</rss>"""

    with open("feed.xml", "w", encoding="utf-8") as f:
        f.write(rss_content)

if __name__ == "__main__":
    news = fetch_articles()
    update_files(news)
