#!/usr/bin/env python3
"""사이트맵·RSS 를 쪽 내용과 커밋 날짜로 다시 만든다. 저장소 맨 위에서: python3 tools/sitedates.py
날짜는 그 쪽을 마지막으로 고친 커밋의 날(아직 커밋 안 했으면 오늘). noindex 쪽은 뺀다."""
import re, subprocess, datetime, pathlib, html
from email.utils import format_datetime
KST = datetime.timezone(datetime.timedelta(hours=9))
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout.strip()
sm = pathlib.Path("sitemap.xml").read_text("utf-8"); rss = pathlib.Path("rss.xml").read_text("utf-8")
home = re.search(r"<loc>(https://[^/<]+/)", sm)[1]
old = {re.search(r"<loc>([^<]+)", b)[1]: b for b in re.findall(r"<url>.*?</url>", sm, re.S)}
pages = {}
for f in [*sorted(pathlib.Path(".").glob("*.html")), *(pathlib.Path(u[len(home):]) for u in old if "/" in u[len(home):])]:
    s = f.read_text("utf-8")
    robots = re.search(r'name="robots"\s+content="([^"]*)', s)
    canon = re.search(r'rel="canonical"\s+href="([^"]*)', s)
    if not canon or (robots and "noindex" in robots[1]):
        continue
    day = git("log", "-1", "--format=%cs", "--", str(f))
    if git("status", "--porcelain", "--", str(f)) or not day:
        day = datetime.datetime.now(KST).date().isoformat()
    pages[home + ("" if f.name == "index.html" else f.as_posix())] = (s, day)
order = [u for u in old if u in pages] + [u for u in pages if u not in old]
assert order and order[0] == home, "홈이 사이트맵 첫 줄이 아님"
urls, items = [], []
for u in order:
    s, day = pages[u]
    imgs = [i for i in re.findall(r"<image:image>.*?</image:image>", old.get(u, "")) if re.search(r"<image:loc>https://[^/]+([^<]+)", i)[1] in s]
    urls.append(f"  <url><loc>{u}</loc><lastmod>{day}</lastmod>{''.join(imgs)}</url>")
    title = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S)[1].strip())
    desc = html.unescape(re.search(r'name="description"\s+content="([^"]*)', s)[1])
    when = format_datetime(datetime.datetime.fromisoformat(day).replace(tzinfo=KST))
    items.append(f"    <item>\n      <title>{html.escape(title, False)}</title>\n      <link>{u}</link>\n      <description>{html.escape(desc, False)}</description>\n      <pubDate>{when}</pubDate>\n    </item>")
pathlib.Path("sitemap.xml").write_text(re.sub(r"  <url>.*</url>", lambda m: "\n".join(urls), sm, flags=re.S), "utf-8")
pathlib.Path("rss.xml").write_text(re.sub(r"    <item>.*</item>", lambda m: "\n".join(items), rss, flags=re.S), "utf-8")
print(len(urls), "쪽")
