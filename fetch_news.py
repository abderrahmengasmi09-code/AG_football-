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

# تغطية شاملة لكل ما تنشره شبكة beIN SPORTS في كرة القدم فقط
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
DEFAULT_IMAGE = SITE_URL + "madrid.jpg"

def is_arabic(text):
    return bool(re.search(r'[\u0600-\u06FF]', text or ""))

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def extract_image(item):
    enclosure = item.find('enclosure')
    if enclosure is not None and enclosure.get('url'):
        return enclosure.get('url')
    media = item.find('{http://yahoo.com}content')
    if media is not None and media.get('url'):
        return media.get('url')
    raw_desc = item.findtext('description') or ""
    img_match = re.search(r'<img[^>]+src="([^">]+)"', raw_desc)
    if img_match:
        return img_match.group(1)
    return DEFAULT_IMAGE

def fetch_articles():
    articles = []
    seen_titles = set()
    headers = {'User-Agent': 'Mozilla/5.0'}
    
    for src in SOURCES:
        try:
            req = urllib.request.Request(src["url"], headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:6]:
                    raw_title = clean_text(item.findtext('title'))
                    title = re.sub(r'\s*-\s*beIN SPORTS.*$', '', raw_title).strip()
                    
                    if not is_arabic(title) or title in seen_titles:
                        continue
                    seen_titles.add(title)
                    
                    desc = clean_text(item.findtext('description'))
                    if len(desc) < 25 or title in desc:
                        desc = f"تغطية حصرية من شبكة beIN SPORTS: {title}. تابعوا كافة التفاصيل والصور ولقطات الأهداف مباشرة على موقع AG_football."
                    
                    img_url = extract_image(item)
                    yt_search = urllib.parse.quote("beIN SPORTS " + title)
                    
                    articles.append({
                        "source": "beIN SPORTS",
                        "title": title,
                        "description": desc,
                        "image": img_url,
                        "video_query": yt_search,
                        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                    })
        except Exception as e:
            print(f"Error fetching {src['name']}: {e}")
            
    return articles[:20]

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
        safe_img = html.escape(art['image'])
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
