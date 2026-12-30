"""Build static entry points for the XP desktop. Run with Python 3."""
import json
import re
import hashlib
from base64 import b64encode
from html import escape
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parent
base = "https://xpproduction.github.io/XpProd/"
source = (root / "index.html").read_text(encoding="utf-8")
source = re.sub(r'<!-- app:start -->.*?<!-- app:end -->','<!-- app:start --><!-- app:end -->',source,flags=re.S)
data = (root / "films.js").read_text(encoding="utf-8")
films = json.loads(data[data.index("["):data.rindex("]")+1])
labels = {"works": "Работы", "services": "Услуги", "about": "О студии", "contact": "Контакты"}
services = json.loads((root / "_services.json").read_text(encoding="utf-8"))
film_by_id = {film[0]:film for film in films}
formats = {"horizontal": "Съёмка", "reels": "Reels", "editing": "Монтаж"}
if not films or len(film_by_id)!=len(films):
    raise ValueError("Expected unique Vimeo IDs")
for video, name, group, token in films:
    if not (re.fullmatch(r"[0-9]{1,16}", video) and re.fullmatch(r"[a-zA-Z0-9]{0,64}",token)
            and group in formats and isinstance(name,str)):
        raise ValueError("Invalid portfolio entry")
if any(not re.fullmatch("[a-z]+",k) for k in services):
    raise ValueError("Invalid service key")

def script_json(value):
    # Prevent an HTML parser from interpreting any data as tags.
    return json.dumps(value,ensure_ascii=False).replace("<",r"\u003c")

def csp_hash(text):
    return "'sha384-"+b64encode(hashlib.sha384(text.encode()).digest()).decode()+"'"

# A single pinned script works on the shared github.io origin without trusting
# scripts from unrelated projects. Never execute the raw contents of films.js.
app = "'use strict';\nconst films = "+script_json(films)+";\n"+(root/"studio.js").read_text(encoding="utf-8")
if "</script" in app.lower():
    raise ValueError("Unexpected script end")
noscript = re.search(r'<noscript><style>(.*?)</style></noscript>',source,re.S)[1]
policy = ("default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; "
          f"script-src {csp_hash(app)}; script-src-attr 'none'; "
          f"style-src 'self' {csp_hash(noscript)}; style-src-attr 'none'; "
          "img-src 'self'; font-src 'self'; manifest-src 'self'; worker-src 'self'; "
          "frame-src https://player.vimeo.com/video/; connect-src 'none'; "
          "require-trusted-types-for 'script'; trusted-types xp-worker")
source = re.sub(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]*">',
                lambda m:m[1]+policy+'">',source)
pages = {
    "home": [re.search(r"<title>(.*?)</title>", source)[1],
             re.search(r'<meta name="description" content="(.*?)">', source)[1]],
    "works": ["Портфолио XPprod — реклама, корпоративные фильмы и Reels",
              f"Посмотрите {len(films)} видео студии XPprod из Екатеринбурга. В портфолио есть съёмки для бизнеса, вертикальные ролики и примеры монтажа."],
    "services": ["Заказать видеосъёмку в Екатеринбурге — услуги видеографа XP Prod",
                 "Снимаем рекламу, корпоративные фильмы и Reels в Екатеринбурге. Посмотрите примеры и узнайте стоимость съёмки для вашего бизнеса в Telegram или по телефону."],
    "about": ["XP Production (XPprod) — студия видеопродакшна в Екатеринбурге",
              "Как команда XPprod работает над видео для компаний, экспертов и блогеров. Наш подход к сценарию и съёмке, портфолио и канал студии."],
    "contact": ["Контакты студии XPprod в Екатеринбурге — телефон и Telegram",
                "Свяжитесь со студией XPprod в Telegram или по телефону +7 982 728-11-34. Обсудим задачу, формат, сроки и стоимость съёмки или монтажа."],
}

def card(film):
    video, name, group, token = film
    url = f'https://vimeo.com/{video}' + ('/' + token if token else '')
    thumb = f'assets/thumbs/vimeo-{video}.webp'
    assert (root / thumb).is_file()
    vertical = group == "reels"
    title = escape(name)
    return (f'<a class="film{" vertical" if vertical else ""}" href="{url}" rel="nofollow" '
            f'data-video="{video}" aria-label="Смотреть «{title}»">'
            f'<span class="frame"><img loading="lazy" decoding="async" alt="" src="{thumb}">'
            '<span class="film-play"><svg aria-hidden="true"><use href="#play"/></svg></span></span>'
            f'<span class="film-name">{title}</span>'
            f'<span class="film-sub">{formats[group]} · {"9:16" if vertical else "16:9"}</span></a>')

def save(name, value):
    if name.endswith('.html'):
        marker = '<!-- app:start -->'
        if value.count(marker)!=1 or value.count(policy)!=1:
            raise ValueError('Missing security policy or script slot')
        value=value.replace(marker,marker+'<script>'+app+'</script>')
    (root / name).write_text(value, encoding="utf-8")

def catalog(keys, groups=None):
    links = ''.join(f'<a href="{key}.html"'+(f' data-group="{groups[key]}"' if groups else '')+
                    '><svg aria-hidden="true"><use href="#folder"/></svg>'
                    f'{escape(services[key]["label"])}</a>' for key in keys)
    return f'<nav class="catalog" aria-label="Услуги студии">{links}</nav>'

def detail_panel(key):
    item = services[key]
    request = quote(f'Здравствуйте, XP Prod! Меня интересует услуга «{item["label"]}». Что нужно для расчёта стоимости?')
    samples = ''.join(card(film_by_id[num]) for num in item['examples'])
    if samples:
        media = f'<div class="samples" aria-label="Примеры работ">{samples}</div>'
    else:
        media = '<div class="ai-art"><img alt="" src="assets/media-d7c526e350.webp"></div>'
    questions = ''.join(f'<div><h3>{escape(q)}</h3><p>{escape(a)}</p></div>'
                        for q,a in item['questions'])
    return f"""
  <section class="panel detail" id="{key}" data-service="{escape(item['label'])}">
   <a class="order-link back-catalog" href="services.html" data-route="services">← Все услуги</a>
   <div class="service-lead">
    <div class="order-intro">
     <h2>{escape(item['heading'])}</h2>
     <p>{escape(item['intro'])}</p>
     <div class="buttons">
      <a class="btn primary" href="https://t.me/Zuan54?text={request}" target="_blank" rel="noopener noreferrer"><svg><use href="#telegram"/></svg>Узнать стоимость</a>
      <a class="btn" href="tel:+79827281134">+7 982 728-11-34</a>
     </div>
    </div>
    {media}
   </div>
   <div class="answers">{questions}</div>
   <div class="more-services">
    <h3>Другие услуги XP Prod в Екатеринбурге</h3>
    {catalog(item['related'])}
    <a class="order-link" href="works.html" data-route="works">Все работы студии</a>
   </div>
  </section>"""

source = re.sub(r'<!-- catalog:start -->.*?<!-- catalog:end -->',
                '<!-- catalog:start -->'+catalog(services)+'<!-- catalog:end -->', source, flags=re.S)
groups = {"corporate":"horizontal", "production":"horizontal", "reklama":"horizontal",
          "reels":"reels", "interview":"reels", "realty":"reels",
          "montazh":"editing", "motion":"editing", "ai":"editing"}
source = re.sub(r'<!-- work-links:start -->.*?<!-- work-links:end -->',
                '<!-- work-links:start -->'+catalog(groups, groups)+'<!-- work-links:end -->', source, flags=re.S)
for key, item in services.items():
    assert key.isalpha() and key not in pages and f'id="{key}"' not in source
    labels[key] = item['label']
    pages[key] = [item['title'],item['description']]

metadata = script_json(pages)
source = re.sub(r'(<script type="application/json" id="pages">).*?(</script>)',
                lambda m: m[1]+metadata+m[2], source)
source = re.sub(r'<sup>\d+</sup>', f'<sup>{len(films)}</sup>', source)
save("index.html", source)
urls = [base]
for key, label in labels.items():
    filename = key + ".html"
    url = base + filename
    urls.append(url)
    title, description = pages[key]
    html = source.replace(f'<title>{pages["home"][0]}</title>', f'<title>{escape(title)}</title>')
    for tag, value in [('name="description"', description), ('property="og:description"', description),
                       ('property="og:title"', title), ('property="og:url"', url)]:
        html = re.sub(f'<meta {tag} content="[^"]*">', lambda _:f'<meta {tag} content="{escape(value)}">', html)
    html = html.replace(f'rel="canonical" href="{base}"', f'rel="canonical" href="{url}"')
    if key in services:
        html = html.replace('<div id="view" tabindex="-1">', '<div id="view" tabindex="-1">'+detail_panel(key))
        if services[key]["examples"]:
            poster = f'assets/thumbs/vimeo-{services[key]["examples"][0]}.webp'
            html = html.replace(f'property="og:image" content="{base}og-cover.png"',
                                f'property="og:image" content="{base}{poster}"')
    # Give the active window the primary heading, also when scripts are disabled.
    html = html.replace('<h1>', '<h2>', 1).replace('</h1>', '</h2>', 1)
    start = html.index(f'id="{key}"')
    html = html[:start] + html[start:].replace('<h2>', '<h1>', 1).replace('</h2>', '</h1>', 1)
    if key == "services" or key in services:
        name = services[key]["heading"] if key in services else "Видеосъёмка для бизнеса в Екатеринбурге"
        service = {
            "@context": "https://schema.org", "@type": "Service", "url": url,
            "name": name, "description": description,
            "serviceType": name if key in services else [s["heading"] for s in services.values()],
            "areaServed": {"@type": "City", "name": "Екатеринбург", "alternateName": "Екб"},
            "provider": {"@id": base + "#studio"}
        }
        html = html.replace('</head>', '<script type="application/ld+json">' +
                            script_json(service) + '</script>\n</head>')
    cls = "window compact" if key in ("about", "contact") else "window"
    html = html.replace('class="window" id="explorer" hidden', f'class="{cls}" id="explorer"')
    html = html.replace('id="caption">Работы', f'id="caption">{escape(label)}')
    parent = 'services' if key in services else key
    html = html.replace(f'data-route="{parent}">{labels[parent]}</a>',
                        f'data-route="{parent}" class="current">{labels[parent]}</a>')
    if key == "works":
        html = html.replace('<div id="grid"></div>', '<div id="grid">\n'+'\n'.join(map(card, films))+'\n</div>')
    else:
        html = html.replace('id="works" class="panel"', 'id="works" class="panel" hidden')
        html = html.replace(f'id="{key}" hidden', f'id="{key}"')
        html = re.sub(r'id="folder-status">\d+ видео', 'id="folder-status">XPprod · Екатеринбург', html)
    assert 'id="explorer" hidden' not in html and f'id="{key}" hidden' not in html
    assert html.count('<h1>') == 1 and f'id="{key}"' in html
    save(filename, html)

save("sitemap.txt", "\n".join(urls) + "\n")
save("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n'
     '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
     + ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls) + '</urlset>\n')
