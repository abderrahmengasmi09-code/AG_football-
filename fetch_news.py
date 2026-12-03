import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import json
import html
import re
from datetime import datetime, timezone
from email.utils import format_datetime

P = "https://"

SOURCES = [
    {"name": "beIN SPORTS", "lang": "ar", "url": P + "://google.com"},
    {"name": "winwin", "lang": "ar", "url": P + "://winwin.com"},
    {"name": "سكاي نيوز عربية", "lang": "ar", "url": P + "://skynewsarabia.com"},
    {"name": "BBC Sport", "lang": "en", "url": P + "feeds.bbci.co.uk/sport/football/rss.xml"},
    {"name": "Sky Sports", "lang": "en", "url": P + "://skysports.com"},
    {"name": "MARCA الإسبانية", "lang": "es", "url": P + "e00-marca.uecdn.es/rss/futbol/primera-division.xml"},
    {"name": "RMC Sport الفرنسية", "lang": "fr", "url": P + "://bfmtv.com"},
    {"name": "Gazzetta الإيطالية", "lang": "it", "url": P + "www.gazzetta.it/rss/calcio.xml"},
    {"name": "Kicker الألمانية", "lang": "de", "url": P + "newsfeed.kicker.de/news/fussball"}
]

SITE_URL = P + "abderrahmengasmi09-code.github.io/AG_football-/"
DEFAULT_IMAGE = SITE_URL + "madrid.jpg"

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def translate_to_arabic(text, source_lang):
    if source_lang == "ar" or not text:
        return text
    try:
        encoded_text = urllib.parse.quote(text)
        url = P + "translate.googleapis." + f"com/translate_a/single?client=gtx&sl={source_lang}&tl=ar&dt=t&q={encoded_text}"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as res:
            data = json.loads(res.read().decode('utf-8'))
            return "".join([part[0] for part in data[0] if part[0]])
    except Exception:
        return text

def fetch_articles():
    articles = []
    headers = {'User-Agent': 'Mozilla/5.0'}
    
    for src in SOURCES:
        try:
            req = urllib.request.Request(src["url"], headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:1]:
                    raw_title = clean_text(item.findtext('title'))
                    raw_desc = clean_text(item.findtext('description'))[:120]
                    link = item.findtext('link') or SITE_URL
                    
                    title_ar = translate_to_arabic(raw_title, src["lang"])
                    desc_ar = translate_to_arabic(raw_desc, src["lang"])
                    
                    img_url = DEFAULT_IMAGE
                    enclosure = item.find('enclosure')
                    if enclosure is not None and enclosure.get('url'):
                        img_url = enclosure.get('url')
                    else:
                        media = item.find('{http://yahoo.com}content')
                        if media is not None and media.get('url'):
                            img_url = media.get('url')
                    
                    if title_ar:
                        articles.append({
                            "source": src["name"],
                            "title": title_ar,
                            "description": desc_ar + "...",
                            "image": img_url,
                            "source_link": link,
                            "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                        })
        except Exception as e:
            print(f"Error fetching {src['name']}: {e}")
            
    return articles[:6]

def update_files(articles):
    if not articles:
        return

    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(articles, f, ensure_ascii=False, indent=2)

    now_rfc = format_datetime(datetime.now(timezone.utc))
    rss_items = ""
    for art in articles[:3]:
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
