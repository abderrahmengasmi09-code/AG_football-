import urllib.request
import xml.etree.ElementTree as ET
import json
import html
import re
from datetime import datetime

# مصادر أخبار كرة القدم المفتوحة (RSS)
RSS_SOURCES = [
    "https://winwin.com/rss",
    "https://skynewsarabia.com/rss/sport.xml"
]

SITE_URL = "https://abderrahmengasmi09-code.github.io/AG_football-/"
DEFAULT_IMAGE = SITE_URL + "madrid.jpg"

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def fetch_articles():
    articles = []
    headers = {'User-Agent': 'Mozilla/5.0'}
    
    for url in RSS_SOURCES:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:6]:
                    title = clean_text(item.findtext('title'))
                    desc = clean_text(item.findtext('description'))[:160] + "..."
                    link = item.findtext('link') or SITE_URL
                    
                    # البحث عن صورة الخبر
                    img_url = DEFAULT_IMAGE
                    enclosure = item.find('enclosure')
                    if enclosure is not None and enclosure.get('url'):
                        img_url = enclosure.get('url')
                    else:
                        media = item.find('{http://yahoo.com}content')
                        if media is not None and media.get('url'):
                            img_url = media.get('url')
                    
                    if title:
                        articles.append({
                            "title": title,
                            "description": desc,
                            "image": img_url,
                            "source_link": link,
                            "date": datetime.utcnow().strftime("%Y-%m-%d %H:%M")
                        })
        except Exception as e:
            print(f"Error fetching {url}: {e}")
            
    return articles[:3]

def update_files(articles):
    if not articles:
        return

    # 1. تحديث ملف news.json لعرض الأخبار في الموقع
    with open("news.json", "w", encoding="utf-8") as f:
        json.dump(articles, f, ensure_ascii=False, indent=2)

    # 2. تحديث ملف feed.xml للنشر التلقائي على منصة X عبر IFTTT
    rss_items = ""
    for idx, art in enumerate(articles):
        safe_title = html.escape(art['title'])
        status_text = html.escape(f"🚨 {art['title']} ⚽🔥\n\n{art['description']}\n\n#كرة_القدم #أخبار_الرياضة #AG_football")
        safe_img = html.escape(art['image'])
        guid = f"{SITE_URL}#auto_{hash(art['title'])}"
        
        rss_items += f"""
  <item>
    <title>{safe_title}</title>
    <link>{SITE_URL}</link>
    <description>{status_text}</description>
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
    print(f"Updated {len(news)} articles successfully.")
