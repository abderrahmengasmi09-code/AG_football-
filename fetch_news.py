import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
import json
import html
import re
from datetime import datetime, timezone

P = "https://"
G_RSS = P + "news.google." + "com/rss/search?q="
IMG_SEARCH = P + "www.bing." + "com/images/search?q="

SOURCES = [
    G_RSS + urllib.parse.quote("site:beinsports.com كرة القدم") + "&hl=ar&gl=EG&ceid=EG:ar",
    G_RSS + urllib.parse.quote("site:beinsports.com لاعب OR مدرب OR انتقالات") + "&hl=ar&gl=EG&ceid=EG:ar",
    G_RSS + urllib.parse.quote("site:beinsports.com أهداف OR ملخص OR مباراة") + "&hl=ar&gl=EG&ceid=EG:ar"
]

# صورة ملعب كرة قدم احتياطية مضمونة من Unsplash في حال تعذر جلب صورة الخبر
SAFE_STADIUM_IMG = P + "https://unsplash.com"

def is_arabic(text):
    return bool(re.search(r'[\u0600-\u06FF]', text or ""))

def clean_text(raw_html):
    text = re.sub(r'<.*?>', '', raw_html or "")
    return html.unescape(text).strip()

def get_news_photo(title, used_images, headers):
    try:
        clean_q = re.sub(r'[^\w\s\u0600-\u06FF]', ' ', title)
        words = " ".join(clean_q.split()[:5])
        query = urllib.parse.quote(words + " كرة قدم")
        url = IMG_SEARCH + query + "&first=1"
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as res:
            page = res.read().decode('utf-8', errors='ignore')
            imgs = re.findall(r'murl&quot;:&quot;(https?://[^&]+?\.(?:jpg|jpeg|webp))', page, re.I)
            blocked = ["google", "gstatic", "logo", "icon", "avatar", "svg"]
            for img in imgs:
                low = img.lower()
                if img not in used_images and not any(b in low for b in blocked):
                    used_images.add(img)
                    return img
    except Exception:
        pass
    return SAFE_STADIUM_IMG

def get_video_link_text(title):
    if any(w in title for w in ["هدف", "أهداف", "ملخص", "مباراة", "فوز", "تعادل", "هزيمة"]):
        return "▶️ اضغط هنا لمشاهدة أهداف وملخص المباراة بالفيديو"
    if any(w in title for w in ["تصريح", "تصريحات", "مؤتمر", "مدرب", "يؤكد"]):
        return "▶️ اضغط هنا لمشاهدة التصريحات واللقاء بالفيديو"
    return "▶️ اضغط هنا لمشاهدة تفاصيل ولقطات الخبر بالفيديو"

def fetch_articles():
    articles = []
    seen_titles = set()
    used_images = set()
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    
    for url in SOURCES:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as response:
                xml_data = response.read()
                root = ET.fromstring(xml_data)
                
                for item in root.findall('.//item')[:5]:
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
                    
                    img_url = get_news_photo(title, used_images, headers)
                    yt_search = urllib.parse.quote("beIN SPORTS " + title)
                    
                    articles.append({
                        "source": "beIN SPORTS",
                        "title": title,
                        "description": desc,
                        "image": img_url,
                        "btn_label": get_video_link_text(title),
                        "video_query": yt_search,
                        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                    })
        except Exception as e:
            print(f"Error: {e}")
            
    return articles[:15]

if __name__ == "__main__":
    news = fetch_articles()
    if news:
        with open("news.json", "w", encoding="utf-8") as f:
            json.dump(news, f, ensure_ascii=False, indent=2)
