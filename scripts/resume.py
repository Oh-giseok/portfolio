# ruff: noqa: E501  (HTML·CSS 템플릿과 한국어 문장은 줄을 나누지 않는다)
"""사이트 데이터(frontend/src/data)로 공개용 이력서 PDF(frontend/public/resume.pdf)를 만든다.

사이트에 없는 내용은 넣지 않는다. 데이터를 고친 뒤 레포 루트에서 실행한다.

    uv run --no-project python scripts/resume.py

HTML을 만든 뒤 Chrome(헤드리스)으로 A4 PDF로 인쇄한다. Chrome 위치가 다르면 CHROME 환경 변수로 지정한다.
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "frontend" / "src" / "data"
PDF = ROOT / "frontend" / "public" / "resume.pdf"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "google-chrome",
    "chromium",
]


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


profile, experience, projects, skills = (
    load("profile.json"),
    load("experience.json"),
    load("projects.json"),
    load("skills.json"),
)
by_slug = {p["slug"]: p for p in projects}
e = escape
SITE = next(
    link["href"] for link in by_slug["portfolio-site"]["links"] if link["label"] == "배포 주소"
)

contacts = [c for c in profile["contact"]["items"] if c["href"] and "이력서" not in c["label"]]
contact_html = "".join(f"<li><span>{e(c['label'])}</span>{e(c['value'])}</li>" for c in contacts)
contact_html += f"<li><span>포트폴리오</span>{e(SITE.removeprefix('https://'))}</li>"

about = profile["about"]
highlights = "".join(
    f"<li><b>{e(h['value'])}</b><span>{e(h['label'])}</span></li>" for h in about["highlights"]
)
ways = "".join(f"<li><b>{e(w['title'])}</b> {e(w['point'])}</li>" for w in about["ways"])

# 경력: 회사 경력 두 곳. 기간은 사이트처럼 근무 기간만 적는다
jobs = [x for x in experience if x["role"].startswith("퍼블리셔")]
cases = {c["title"]: c for c in by_slug["publishing"]["cases"]}
job_extra = {
    "하고하우스": [f"{c['title']}: {c['result']}" for c in cases.values() if c.get("result")],
}
job_html = ""
for j in jobs:
    extra = job_extra.get(j["short"], [])
    items = "".join(f"<li>{e(i)}</li>" for i in j["items"])
    results = "".join(f"<li class=result>{e(r)}</li>" for r in extra)
    job_html += f"""
    <article class=entry>
      <header><h3>{e(j["org"])}</h3><p>{e(j["role"])} · {e(j["period"])}</p></header>
      <ul>{results}{items}</ul>
    </article>"""

# 프로젝트: 최근 순. 담당(mine)과 대표 문제 해결 하나
order = ["eatlog", "portfolio-site", "eatlicious", "gem", "story"]
short_mine = {
    # 사이트 문장을 그대로 두면 너무 길어 같은 뜻으로 줄였다
    "개인 배포 환경 구성: 웹은 Vercel, FastAPI는 Railway(Dockerfile, 배포 전 마이그레이션, 헬스체크, 미디어 볼륨), DB는 Neon. Vercel rewrite로 API와 소셜 로그인 콜백을 Railway로 연결하고 Google·Naver·Kakao 로그인 확인": "개인 배포 환경 구성: 웹은 Vercel, FastAPI는 Railway(Dockerfile, 배포 전 마이그레이션, 헬스체크), DB는 Neon. Google·Naver·Kakao 로그인 확인",
}
proj_html = ""
for slug in order:
    p = by_slug[slug]
    name = "포트폴리오 사이트" if slug == "portfolio-site" else p["name"]
    mine = "".join(f"<li>{e(short_mine.get(m, m))}</li>" for m in p["mine"])
    case = p.get("cases", [])
    case_html = ""
    if case and slug in ("eatlog", "eatlicious", "portfolio-site"):
        c = case[1] if slug == "eatlog" else case[0]
        case_html = f"<p class=case><b>문제 해결 · {e(c['title'])}</b> {e(c['solution'])}</p>"
    links = " · ".join(
        e(link["href"].removeprefix("https://").removeprefix("www.").rstrip("/"))
        for link in p["links"]
        if link.get("href")
    )
    one = (
        '개인 포트폴리오 웹사이트와 "저에 대해 물어보세요" 챗봇'
        if slug == "portfolio-site"
        else p["oneLine"]
    )
    proj_html += f"""
    <article class=entry>
      <header><h3>{e(name)} <small>{e(one)}</small></h3><p>{e(p["meta"])} · {e(p["period"])}</p></header>
      <p class=role>담당: {e(p["role"])}</p>
      <ul>{mine}</ul>
      {case_html}
      <p class=stack>{e(", ".join(p["stack"]))}</p>
      <p class=links>{links}</p>
    </article>"""

edu_html = ""
for x in [x for x in experience if not x["role"].startswith("퍼블리셔")][::-1]:
    detail = (
        "하이미디어 컴퓨터학원"
        if x["role"] != "수료"
        else "수료 · 팀 프로젝트 3개(Eatlog, Story, GEM)"
    )
    edu_html += f"<li><b>{e(x['org'])}</b><span>{e(x['period'])}</span><em>{e(detail)}</em></li>"

skill_rows = "".join(
    f"<tr><th>{e(g['title'])}</th><td>{e(', '.join(g['items']))}</td></tr>"
    for g in skills["groups"]
)

job = profile["jobSeeking"]
html = f"""<!doctype html>
<html lang=ko><head><meta charset=utf-8><title>오기석 이력서</title>
<link rel=stylesheet href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
@page {{ size: A4; margin: 14mm 15mm; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ font-family: 'Pretendard Variable', Pretendard, 'Malgun Gothic', sans-serif; color: #14161a; font-size: 9.2pt; line-height: 1.55; word-break: keep-all; }}
ul {{ list-style: none; }}
.top {{ display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; padding-bottom: 12px; border-bottom: 2px solid #14161a; }}
.top h1 {{ font-size: 24pt; letter-spacing: -0.02em; line-height: 1.1; }}
.top h1 small {{ display: block; font-size: 9pt; color: #2f5bea; letter-spacing: 0.08em; font-weight: 700; margin-bottom: 6px; }}
.top .contact li {{ font-size: 8.6pt; text-align: right; }}
.top .contact span {{ color: #646a75; margin-right: 8px; font-size: 7.8pt; }}
section {{ margin-top: 14px; }}
h2 {{ font-size: 10.5pt; color: #1f4fd8; letter-spacing: 0.02em; padding-bottom: 4px; border-bottom: 1px solid #dde0e6; margin-bottom: 8px; }}
.lead {{ font-size: 9.6pt; }}
.want {{ margin-top: 4px; color: #646a75; }}
.nums {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 10px; }}
.nums li {{ background: #eef2f8; border-radius: 8px; padding: 8px 10px; }}
.nums b {{ display: block; font-size: 13pt; color: #1f4fd8; line-height: 1.2; }}
.nums span {{ font-size: 7.8pt; color: #646a75; }}
.ways li {{ margin-bottom: 3px; }}
.ways b {{ margin-right: 4px; }}
.entry {{ margin-bottom: 10px; break-inside: avoid; }}
section > h2 {{ break-after: avoid; }}
.entry header {{ display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }}
.entry h3 {{ font-size: 10pt; }}
.entry h3 small {{ font-weight: 500; color: #646a75; font-size: 8.4pt; margin-left: 6px; }}
.entry header p {{ color: #646a75; font-size: 8.2pt; white-space: nowrap; }}
.entry ul {{ margin-top: 3px; }}
.entry li {{ padding-left: 10px; position: relative; }}
.entry li::before {{ content: ''; position: absolute; left: 1px; top: 0.68em; width: 3px; height: 3px; border-radius: 50%; background: #959ba6; }}
.entry li.result {{ font-weight: 700; color: #1f4fd8; }}
.entry li.result::before {{ background: #2f5bea; }}
.role {{ font-weight: 600; margin-top: 2px; }}
.case {{ margin-top: 4px; background: #eef2f8; border-radius: 6px; padding: 5px 8px; font-size: 8.4pt; }}
.case b {{ margin-right: 4px; }}
.stack {{ margin-top: 4px; color: #646a75; font-size: 8pt; }}
.links {{ color: #1f4fd8; font-size: 8pt; }}
.edu li {{ display: grid; grid-template-columns: 1fr auto; column-gap: 12px; margin-bottom: 4px; }}
.edu span {{ color: #646a75; font-size: 8.2pt; }}
.edu em {{ font-style: normal; color: #646a75; font-size: 8.2pt; grid-column: 1 / -1; }}
table {{ border-collapse: collapse; width: 100%; }}
th {{ text-align: left; white-space: nowrap; color: #646a75; font-weight: 600; font-size: 8.2pt; padding: 3px 12px 3px 0; vertical-align: top; width: 1%; }}
td {{ padding: 3px 0; font-size: 8.6pt; border-bottom: 1px solid #eef0f3; }}
.page-break {{ break-before: page; }}
footer {{ margin-top: 14px; color: #959ba6; font-size: 7.6pt; }}
</style></head><body>
<div class=top>
  <h1><small>{e(profile["nameEn"])} · {e(profile["role"])}</small>{e(profile["name"])}</h1>
  <ul class=contact>{contact_html}</ul>
</div>

<section>
  <h2>소개</h2>
  <p class=lead>{e(about["lead"])}</p>
  <p class=want>{e(job["desiredRole"])} {e(job["availability"])}</p>
  <ul class=nums>{highlights}</ul>
</section>

<section>
  <h2>경력 · 퍼블리셔 7년</h2>
  {job_html}
</section>

<section>
  <h2>일하는 방식</h2>
  <ul class=ways>{ways}</ul>
</section>

<section>
  <h2>프로젝트</h2>
  {proj_html}
</section>

<section>
  <h2>교육</h2>
  <ul class=edu>{edu_html}</ul>
</section>

<section>
  <h2>기술</h2>
  <table>{skill_rows}</table>
</section>

<footer>포트폴리오 사이트({e(SITE.removeprefix("https://"))})의 내용으로 만든 이력서입니다. 프로젝트별 담당 범위와 코드는 사이트에서 볼 수 있습니다.</footer>
</body></html>"""


def find_chrome():
    for c in [os.environ.get("CHROME"), *CHROME_CANDIDATES]:
        if c and (Path(c).is_file() or shutil.which(c)):
            return c
    sys.exit("Chrome을 찾지 못했습니다. CHROME 환경 변수에 실행 파일 경로를 지정하세요.")


with tempfile.TemporaryDirectory() as tmp:
    page = Path(tmp) / "resume.html"
    page.write_text(html, encoding="utf-8")
    subprocess.run(
        [
            find_chrome(),
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            # 글꼴(Pretendard)을 내려받을 시간을 준다
            "--virtual-time-budget=15000",
            f"--user-data-dir={Path(tmp) / 'chrome'}",
            f"--print-to-pdf={PDF}",
            page.as_uri(),
        ],
        check=True,
        stderr=subprocess.DEVNULL,
    )
print("ok", PDF.relative_to(ROOT), f"{PDF.stat().st_size // 1024}KB")
