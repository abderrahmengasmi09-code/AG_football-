import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import json
import html
import re
from datetime import datetime, timezone
from email.utils import format_datetime

P = "https://"

# نفس المصادر الرسمية الخمسة التي اخترناها سابقاً دون تغيير
SOURCES = [
    {"name": "beIN SPORTS", "url": P + "://google.com"},
    {"name": "winwin", "url": P + "://winwin.com"},
    {"name": "سكاي نيوز عربية", "url": P + "://skynewsarabia.com"},
    {"name": "فرانس 24 رياضة", "url": P + "://france24.com"},
    {"name": "الشرق الأوسط رياضة", "url": P + "://aawsat.com"}
]

SITE_URL = P + "abderrahmengasmi09-code.github.io/AG_football-/"
DEFAULT_IMAGE = SITE_URL + "madrid.jpg"

def is_arabic(text):
    return bool(re.search(r'[\u0600-\u06FF]', text or ""))

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def detect_category(title):
    if any(k in title for k in ["صلاح", "محرز", "حكيمي", "مرموش", "بن رحمة", "دياز", "محترف", "عربي"]):
        return "arab"
    if any(k in title for k in ["انتقال", "صفقة", "رسميا", "مفاوضات", "تعاقد", "يرحل", "ينضم"]):
        return "tr"
    if any(k in title for k in ["كأس الاتحاد", "كأس الملك", "كأس فرنسا", "الدوري الأوروبي", "المؤتمر الأوروبي", "يوروبا ليغ"]):
        return "cups"
    if any(k in title for k in ["أبطال إفريقيا", "الكونفدرالية", "أبطال أوروبا", "الشامبيونزليج"]):
        return "caf"
    if any(k in title for k in ["هدف", "أهداف", "ملخص", "لقطات", "شاهد", "فيديو"]):
        return "vid"
    return "eu"

def fetch_articles():
    articles = []
    headers = {'User-Agent': 'Mozilla/5.0'}
    
    for src in SOURCES:
        try:
            clean_u = src["url"].replace("://://", "://")
            req = urllib.request.Request(clean_u, headers=headers)

            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:4]:
                    title = clean_text(item.findtext('title'))
                    desc = clean_text(item.findtext('description'))
                    
                    # عرض الأخبار العربية فقط ومنع أي لغة أخرى
                    if not is_arabic(title):
                        continue
                    
                    if len(desc) < 25 or desc == title:
                        desc = f"تغطية خاصة من {src['name']}: {title}. تابعوا كافة التفاصيل والتحديثات اللحظية مباشرة على موقع AG_football."
                    
                    img_url = DEFAULT_IMAGE
                    enclosure = item.find('enclosure')
                    if enclosure is not None and enclosure.get('url'):
                        img_url = enclosure.get('url')
                    else:
                        media = item.find('{http://yahoo.com}content')
                        if media is not None and media.get('url'):
                            img_url = media.get('url')
                    
                    articles.append({
                        "source": src["name"],
                        "cat": detect_category(title),
                        "title": title,
                        "description": desc,
                        "image": img_url,
                        "video_query": urllib.parse.quote(title + " أهداف ملخص"),
                        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                    })
        except Exception as e:
            print(f"Error fetching {src['name']}: {e}")
            
    return articles[:15]

def update_files(articles):
    if not articles:
        return

    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(articles, f, ensure_ascii=False, indent=2)

    # تحديث ملف feed.xml الموحد للنشر التلقائي على X وفيسبوك وتيك توك مستقبلاً
    now_rfc = format_datetime(datetime.now(timezone.utc))
    rss_items = ""
    social_items = [a for a in articles if not ("ملخص" in a['title'] and "هدف" not in a['title'] and "أهداف" not in a['title'])]
    for art in social_items[:3]:
        safe_title = html.escape(art['title'])
        short_title = art['title'][:105]
        status_text = html.escape(f"🚨 {short_title} ⚽🔥\n📰 المصدر: {art['source']}\n\n#كرة_القدم #أخبار_الرياضة #AG_football")
        safe_img = html.escape(art['image'])
        guid = f"{SITE_URL}#post_{abs(hash(art['title']))}"
        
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
  <title>AG_football | كورة لايف الشاملة</title>
  <link>{SITE_URL}</link>
  <description>تغطية لحظية لأهم أخبار كرة القدم العالمية والعربية</description>{rss_items}
</channel>
</rss>"""

    with open("feed.xml", "w", encoding="utf-8") as f:
        f.write(rss_content)

if __name__ == "__main__":
    news = fetch_articles()
    update_files(news)
