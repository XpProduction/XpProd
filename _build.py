"""Build static entry points for the XP desktop. Run with Python 3."""
import json
import re
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent
base = "https://xpproduction.github.io/XpProd/"
source = (root / "index.html").read_text(encoding="utf-8")
data = (root / "films.js").read_text(encoding="utf-8")
films = json.loads(data[data.index("["):data.rindex("]")+1])
labels = {"works": "Работы", "services": "Услуги", "about": "О студии", "contact": "Контакты"}
formats = {"horizontal": "Съёмка", "reels": "Reels", "editing": "Монтаж"}
pages = {
    "home": [re.search(r"<title>(.*?)</title>", source)[1],
             re.search(r'<meta name="description" content="(.*?)">', source)[1]],
    "works": ["Портфолио XPprod — реклама, корпоративные фильмы и Reels",
              f"Посмотрите {len(films)} видео студии XPprod из Екатеринбурга. В портфолио есть съёмки для бизнеса, вертикальные ролики и примеры монтажа."],
    "services": ["Заказать видеосъёмку в Екатеринбурге — студия XPprod",
                 "Снимаем рекламу, корпоративные фильмы и Reels в Екатеринбурге. Посмотрите примеры и узнайте стоимость съёмки для вашего бизнеса в Telegram или по телефону."],
    "about": ["О студии XPprod — команда видеопродакшна в Екатеринбурге",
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
    (root / name).write_text(value, encoding="utf-8")

metadata = json.dumps(pages, ensure_ascii=False).replace("<", r"\u003c")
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
    html = source.replace(f'<title>{pages["home"][0]}</title>', f'<title>{title}</title>')
    for tag, value in [('name="description"', description), ('property="og:description"', description),
                       ('property="og:title"', title), ('property="og:url"', url)]:
        html = re.sub(f'<meta {tag} content="[^"]*">', f'<meta {tag} content="{escape(value)}">', html)
    html = html.replace(f'rel="canonical" href="{base}"', f'rel="canonical" href="{url}"')
    # Give the active window the primary heading, also when scripts are disabled.
    html = html.replace('<h1>', '<h2>', 1).replace('</h1>', '</h2>', 1)
    start = html.index(f'id="{key}"')
    html = html[:start] + html[start:].replace('<h2>', '<h1>', 1).replace('</h2>', '</h1>', 1)
    if key == "services":
        service = {
            "@context": "https://schema.org", "@type": "Service", "url": url,
            "name": "Видеосъёмка для бизнеса в Екатеринбурге",
            "serviceType": ["Рекламная видеосъёмка", "Корпоративные фильмы", "Съёмка Reels", "Видеомонтаж"],
            "areaServed": {"@type": "City", "name": "Екатеринбург", "alternateName": "Екб"},
            "provider": {"@id": base + "#studio"}
        }
        html = html.replace('</head>', '<script type="application/ld+json">' +
                            json.dumps(service, ensure_ascii=False) + '</script>\n</head>')
    cls = "window compact" if key in ("about", "contact") else "window"
    html = html.replace('class="window" id="explorer" hidden', f'class="{cls}" id="explorer"')
    html = html.replace('id="caption">Работы', f'id="caption">{label}')
    html = html.replace(f'data-route="{key}">{label}</a>', f'data-route="{key}" class="current">{label}</a>')
    if key == "works":
        html = html.replace('<div id="grid"></div>', '<div id="grid">\n'+'\n'.join(map(card, films))+'\n</div>')
    else:
        html = html.replace('id="works" class="panel"', 'id="works" class="panel" hidden')
        html = html.replace(f'id="{key}" hidden', f'id="{key}"')
        html = re.sub(r'id="folder-status">\d+ видео', 'id="folder-status">XPprod · Екатеринбург', html)
    assert 'id="explorer" hidden' not in html and f'id="{key}" hidden' not in html
    save(filename, html)

save("sitemap.txt", "\n".join(urls) + "\n")
save("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n'
     '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
     + ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls) + '</urlset>\n')
