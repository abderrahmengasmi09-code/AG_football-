"""يجلب أخبار كرة القدم وصورها مباشرة من موقع beIN SPORTS العربي ويكتبها في news.json."""
import urllib.request
import urllib.parse
import json
import html
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

BASE = "https://www.beinsports.com"
PAGES = [BASE + "/ar-mena/", BASE + "/ar-mena/" + urllib.parse.quote("كرة-القدم")]
FOOTBALL = "/ar-mena/" + "كرة-القدم" + "/"
MAX_ARTICLES = 15
OUTPUT = "news.json"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as res:
        return res.read().decode("utf-8", errors="ignore")


def meta(page, prop):
    for pat in (rf'<meta[^>]+(?:property|name)="{re.escape(prop)}"[^>]+content="([^"]*)"',
                rf'<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="{re.escape(prop)}"'):
        m = re.search(pat, page, re.I)
        if m:
            return html.unescape(m.group(1)).strip()
    return ""


def article_links():
    links = []
    for page_url in PAGES:
        try:
            page = get(page_url)
        except Exception as e:
            print(f"Error {page_url}: {e}")
            continue
        for href in re.findall(r'href="(/ar-mena/[^"#?]+)"', page):
            path = urllib.parse.unquote(html.unescape(href))
            if path.startswith(FOOTBALL) and path.count("/") >= 4 and path not in links:
                links.append(path)
    return links


def article_date(path, page):
    m = re.search(r'"datePublished"\s*:\s*"([^"]+)"', page)
    if m:
        try:
            raw = re.sub(r"\.(\d{6})\d*", r".\1", m.group(1).replace("Z", "+00:00"))
            return datetime.fromisoformat(raw).astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M")
        except ValueError:
            pass
    m = re.search(r"(\d{4}-\d{2}-\d{2})$", path)
    if m:
        return m.group(1) + " 00:00"
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")


def read_article(path):
    url = BASE + urllib.parse.quote(path)
    try:
        page = get(url)
    except Exception as e:
        print(f"Error {path}: {e}")
        return None
    title = meta(page, "og:title") or meta(page, "twitter:title")
    title = re.sub(r"\s*[|\-–]\s*beIN SPORTS.*$", "", title, flags=re.I).strip()
    image = meta(page, "og:image") or meta(page, "twitter:image")
    if not title or not re.search(r"[\u0600-\u06ff]", title) or not image.startswith("http"):
        return None  # لا صورة أصلية = لا خبر، بدون صور احتياطية
    return {
        "title": title,
        "description": meta(page, "og:description") or meta(page, "description"),
        "image": image,
        "source": "beIN SPORTS",
        "date": article_date(path, page),
        "url": url,
        "video_query": urllib.parse.quote(title + " beIN SPORTS"),
        "btn_label": "▶️ مشاهدة الفيديو",
    }


def main():
    links = article_links()
    print(f"Found {len(links)} football links")
    with ThreadPoolExecutor(max_workers=6) as pool:
        items = [a for a in pool.map(read_article, links[:40]) if a]
    seen, news = set(), []
    for a in sorted(items, key=lambda a: a["date"], reverse=True):
        if a["title"] not in seen:
            seen.add(a["title"])
            news.append(a)
    news = news[:MAX_ARTICLES]
    if not news:
        print("No articles found; keeping existing news.json")
        return
    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump(news, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(news)} articles")
    for a in news[:5]:
        print(a["date"], "|", a["title"][:50], "|", a["image"][:60])
    import html
    from datetime import datetime, timezone
    from email.utils import format_datetime

    P = "https://"
    SITE_URL = P + "abderrahmengasmi09-code.github.io/AG_football-/"
    now_rfc = format_datetime(datetime.now(timezone.utc))
    rss_items = ""
    for art in news[:3]:
        safe_title = html.escape(art["title"])
        short_title = art["title"][:105]
        status_text = html.escape(f"🚨 {short_title} ⚽🔥\n📺 المصدر: beIN SPORTS\n\n#beINSPORTS #كرة_القدم #AG_football")
        safe_img = html.escape(art.get("image") or (SITE_URL + "madrid.jpg"))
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
  <title>AG_football | أخبار كرة القدم</title>
  <link>{SITE_URL}</link>
  <description>تغطية لحظية لأهم أخبار كرة القدم من beIN SPORTS</description>{rss_items}
</channel>
</rss>"""

    with open("feed.xml", "w", encoding="utf-8") as f:
        f.write(rss_content)
    print("Updated feed.xml for X/IFTTT")


if __name__ == "__main__":
    main()
