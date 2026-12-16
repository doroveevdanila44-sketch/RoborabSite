"""Собирает русскоязычную витрину из src/pieces в dist."""
from base64 import b64encode
import hashlib
import html
import json
import os
from io import BytesIO
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory

from PIL import Image
from catalog_seo import read_rates, offer, agent_pages

ROOT = Path(__file__).resolve().parent
SITE = os.environ.get('SITE_URL', 'https://roborab.com').rstrip('/')
HOME = SITE + '/'
# Идентификатор потока Google Analytics 4 вида G-XXXXXXXXXX. Пусто: GA4 не подключается.
GA_ID = 'G-52KR1HEXTD'
# Номер счётчика Яндекс Метрики. Пусто: счётчик не подключается.
METRIKA_ID = '114254549'
BRAND = 'РОБОРАБ'
LEGAL_NAME = 'ООО «РОБОРАБ»'
TAX_ID = '7804723806'
REGISTRATION_ID = '1267800091404'
LEGAL_DETAILS = f'{LEGAL_NAME} · ИНН {TAX_ID} · ОГРН {REGISTRATION_ID}'
TITLE = 'РОБОРАБ — голосовые и чат-агенты, автоматизация бизнеса'
UTP = 'Бесплатный первичный аудит бизнес-процессов в ИИ-чате РОБОРАБ'
DESCRIPTION = ('Голосовые ИИ-агенты для входящих и исходящих звонков, чат-агенты для продаж, '
               'CRM, ERP и веб-разработка. Цены, сроки и бесплатный аудит в ИИ-чате РОБОРАБ.')
ABOUT = ('РОБОРАБ — российская технологическая компания, специализирующаяся на автоматизации бизнес-процессов, '
         'разработке голосовых и чат-агентов, CRM, ERP и веб-разработке. '
         'Компания бесплатно проводит первичный аудит бизнес-процессов в ИИ-чате. '
         'Агент уточняет задачу и помогает определить, что можно автоматизировать.')
CHAT = 'https://chat.roborab.com/?lang=ru'
ORG = {'@id': HOME + '#organization'}
WEBSITE = {'@id': HOME + '#website'}


def wave_path(w=1440, h=900, gap=26, lam=170, step=28):
    """Диагональные волны: размах растёт вправо, как столбцы. Один path на всё поле."""
    import math
    ang = -0.52
    cs, sn = math.cos(ang), math.sin(ang)
    diag = math.hypot(w, h)

    def smooth(v):
        v = max(0.0, min(1.0, v))
        return v * v * (3 - 2 * v)

    parts = []
    k = 0
    y = -diag / 2
    while y <= diag / 2:
        pts = []
        px = -diag / 2
        while px <= diag / 2:
            sx = w / 2 + px * cs - y * sn
            sy = h / 2 + px * sn + y * cs
            if -60 <= sx <= w + 60 and -60 <= sy <= h + 60:
                amp = 4 + 28 * smooth(sx / w * 1.1) ** 1.4
                yy = y + amp * math.sin(px / lam * 2 * math.pi + k * 0.35)
                pts.append((w / 2 + px * cs - yy * sn, h / 2 + px * sn + yy * cs))
            elif pts:
                break
            px += step
        if len(pts) > 2:
            d = f'M{pts[0][0]:.0f} {pts[0][1]:.0f}'
            for i in range(1, len(pts) - 1):
                mx = (pts[i][0] + pts[i + 1][0]) / 2
                my = (pts[i][1] + pts[i + 1][1]) / 2
                d += f'Q{pts[i][0]:.0f} {pts[i][1]:.0f} {mx:.0f} {my:.0f}'
            parts.append(d)
        y += gap
        k += 1
    return ''.join(parts)


def wave_uri(color):
    from urllib.parse import quote
    svg = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 900' preserveAspectRatio='xMaxYMax slice'>"
           f"<path d='{wave_path()}' fill='none' stroke='{color}' stroke-width='1'/></svg>")
    return 'url("data:image/svg+xml,' + quote(svg, safe="/:=") + '")'


def read_piece(name):
    return (ROOT / 'src' / 'pieces' / name).read_text(encoding='utf-8')


def pricing_with_projects(markup, counts):
    """Сохраняем исходный срок для диагноста. Очередь считаем по средней длительности."""
    remaining = dict(counts)
    capacity = 2

    def render_card(match):
        title = html.unescape(match['title'].strip())
        count = remaining.pop(title, 0)
        if type(count) is not int or count < 0:
            raise ValueError(f'Некорректное число проектов для «{title}»')
        if not count:
            return match[0]
        word = 'проектов'
        if not 11 <= count % 100 <= 14:
            if count % 10 == 1:
                word = 'проект'
            elif 2 <= count % 10 <= 4:
                word = 'проекта'
        weeks = re.search(r'<strong>(\d+)\s*[–—-]\s*(\d+)\s+недел[ьяи]</strong>', match['time'])
        if not weeks or not 0 < int(weeks[1]) <= int(weeks[2]):
            raise ValueError(f'Проверьте диапазон срока запуска для «{title}»')
        average = (int(weeks[1]) + int(weeks[2])) / 2
        wait_days = int(average * count / capacity * 7 + 0.5)
        button = (f'<button type="button" class="rr-price-work" aria-haspopup="dialog" '
                  f'aria-controls="rr-work-dialog" data-wait-days="{wait_days}" hidden>'
                  f'<span class="rr-work-dot" aria-hidden="true"></span>В работе {count} {word}</button>')
        return (match['header'] + '<div class="rr-price-meta">\n'
                f'            {match["time"]}\n            {button}\n          </div>')

    result = re.sub(
        r'(?P<header><article class="rr-price-card">\s*<h3>(?P<title>[^<]+)</h3>\s*'
        r'<p class="rr-price-amount">[^\n]+</p>\s*)(?P<time><p class="rr-price-time">[^\n]+</p>)',
        render_card, markup)
    if remaining:
        raise ValueError(f'Проверьте названия услуг в счётчиках: {", ".join(remaining)}')
    return result


# Диагност читает текст h3 из HTML как ключ. Показываем только аббревиатуру
# и пояснение рядом, сохраняя идентификаторы в ссылках и форме.
PRICE_DEFINITIONS = {
    'CRM для продаж': 'система управления взаимоотношениями с клиентом',
    'ERP для учёта работ': 'система планирования ресурсов предприятия',
}


def public_price_headings(markup):
    for key, description in PRICE_DEFINITIONS.items():
        short, suffix = key.split(' ', 1)
        heading = f'<h3>{html.escape(key)}</h3>'
        if markup.count(heading) != 1:
            raise ValueError(f'Проверьте заголовок «{key}» в каталоге')
        markup = markup.replace(heading, (
            f'<hgroup class="rr-price-definition">'
            f'<h3>{html.escape(short)}<span hidden> {html.escape(suffix)}</span></h3> '
            f'<p>— {html.escape(description)}</p></hgroup>'
        )).replace(f'aria-label="Уточнить детали — {html.escape(key)}"',
                   f'aria-label="Уточнить детали — {html.escape(short)}"')
    return markup


def priced_product_options(markup):
    names = re.findall(r'<article class="rr-price-card(?: [^"]*)?">\s*<h3>(.*?)</h3>', markup, re.S)
    if not names:
        raise ValueError('В прайсе нет карточек для формы')
    labels = [html.escape(html.unescape(name.strip())) for name in names]
    return ''.join(f'<option value="{label}">{label.split()[0] if label in PRICE_DEFINITIONS else label}</option>' for label in labels)


def read_products(markup, admin_price):
    details = json.loads(read_piece('solutions.json').replace('{{ADMIN_PRICE}}', admin_price))
    products = {}
    for key, section in re.findall(r'<section class="product[^"]*" id="([^"]+)">(.*?)</section>', markup, re.S):
        name, tag = re.search(r'<h3>(.*?)</h3><p class="tag">(.*?)</p>', section, re.S).groups()
        features = re.search(r'<ul class="feats[^"]*">(.*?)</ul>', section, re.S)[1]
        status = re.search(r'<span class="product-status">(.*?)</span>', section)
        product = details[key]
        path = '/solutions/' + product['slug']
        products[key] = {
            **product, 'key': key, 'path': path, 'url': SITE + path, 'name': html.unescape(name),
            'tag': html.unescape(tag), 'chat': html.unescape(re.search(r'<a class="btn" href="([^"]+)"', section)[1]),
            'status': 'В разработке' if key == 'booking' else (html.unescape(status[1]) if status else ''),
            'features': [html.unescape(re.sub(r'</?strong>', '', item))
                         for item in re.findall(r'<li>(.*?)</li>', features, re.S)],
        }
    if products.keys() != details.keys():
        raise ValueError('Карточки каталога и данные страниц решений должны совпадать')
    return list(products.values())


def service(product):
    return {'@type': 'Service', '@id': product['url'] + '#service', 'name': product['title'],
            'alternateName': product['name'], 'url': product['url'],
            'description': product['description'], 'provider': ORG,
            'image': [SITE + SHOT_URLS[n].split('?')[0] for n, _ in SHOTS.get(product['key'], [])[:3]]}


def schema(title, description, url, products, product=None, faq=(), rates=None, company=False):
    graph = [
        {'@type': 'Organization', **ORG, 'name': BRAND, 'alternateName': ['RoboRab', 'РОБОРАБ AI'],
         'legalName': LEGAL_NAME, 'taxID': TAX_ID,
         'identifier': {'@type': 'PropertyValue', 'propertyID': 'ОГРН', 'value': REGISTRATION_ID},
         'disambiguatingDescription': ABOUT, 'slogan': 'Помогаем зарабатывать больше и выглядеть лучше',
         'telephone': '+79939878344', 'email': 'roborab.digital@mail.ru',
         'knowsAbout': ['голосовые ИИ-агенты для входящих и исходящих звонков', 'чат-агенты продаж', 'автоматизация бизнес-процессов', 'внедрение искусственного интеллекта', 'ИИ-агенты', 'мультиагентные системы', 'CRM', 'интеграция с 1С', 'SEO и GEO', 'веб-разработка'],
         'url': HOME, 'logo': HOME + 'assets/appicon.webp', 'description': ABOUT,
         'contactPoint': [{'@type': 'ContactPoint', 'telephone': '+79619681437', 'contactType': 'Дальний Восток'}, {'@type': 'ContactPoint', 'url': CHAT,
                          'contactType': 'Консультация по внедрению', 'availableLanguage': 'ru'}]},
        {'@type': 'WebSite', **WEBSITE, 'name': BRAND, 'alternateName': 'RoboRab',
         'url': HOME, 'inLanguage': 'ru', 'publisher': ORG},
    ]
    main_service = service(product) if product else {
        '@type': 'Service', '@id': HOME + '#service', 'name': 'Внедрение ИИ в бизнес-процессы и профессии',
        'serviceType': 'Внедрение ИИ-агентов',
        'url': HOME, 'description': ABOUT, 'provider': ORG,
        'hasOfferCatalog': {
            '@type': 'OfferCatalog', 'name': 'Продукты и услуги РОБОРАБ',
            'url': HOME + '#solution-catalog',
        },
    }
    page = {'@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
            'description': description, 'inLanguage': 'ru', 'isPartOf': WEBSITE,
            'about': {'@id': main_service['@id']}}
    if not product:
        page['about'] = [ORG, page['about']]
    if product:
        page['mainEntity'] = {'@id': main_service['@id']}
        page['breadcrumb'] = {'@id': url + '#breadcrumbs'}
        graph.append({
            '@type': 'BreadcrumbList', **page['breadcrumb'],
            'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': BRAND, 'item': HOME},
                {'@type': 'ListItem', 'position': 2, 'name': product['title'], 'item': url},
            ],
        })
    elif faq:
        page['@type'] = ['WebPage', 'FAQPage']
        page['mainEntity'] = [
            {'@type': 'Question', 'name': question,
             'acceptedAnswer': {'@type': 'Answer', 'text': answer}}
            for question, answer in faq
        ]
    if not product:
        graph.append({
            '@type': 'ItemList', '@id': HOME + '#solution-pages', 'name': 'Кейсы и услуги РОБОРАБ',
            'numberOfItems': len(products),
            'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': item['title'], 'url': item['url']}
                                for i, item in enumerate(products, 1)]})
        graph.append({
            '@type': 'Service', '@id': HOME + '#free-diagnostics', 'name': 'Бесплатная диагностика в ИИ-чате РОБОРАБ',
            'serviceType': 'Диагностика внедрения ИИ', 'provider': ORG, 'url': CHAT, 'areaServed': 'RU',
            'description': 'Расскажите о деле ИИ-агенту в чате РОБОРАБ: он отвечает сразу, в любое время, без ожидания консультанта. Разберём, где теряются время и деньги, и честно скажем, поможет ли система. Без обязательств.',
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'RUB', 'url': CHAT}})
    if company:
        page.update({'@type': 'AboutPage', 'about': ORG, 'mainEntity': ORG})
        graph = graph[:2] + [page]
    else:
        if rates:
            targets = {item['name']: item['url'] for item in products}
            main_service['hasOfferCatalog']['itemListElement'] = [
                offer(name, rate, targets.get(name, HOME + '#solution-catalog'))
                for name, rate in rates.items()]
        if product:
            if not main_service['image']:
                del main_service['image']
            if 'rate' in product:
                main_service['offers'] = offer(product['name'], product['rate'], url)
        graph.extend([page, main_service])
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('<', '\\u003c')


def document(title, description, url, structured_data, body, stylesheet, script=None, analytics=None, metrika=None):
    head = read_piece('head.html').replace('{{TITLE}}', html.escape(title)).replace(
        '{{DESCRIPTION}}', html.escape(description))
    og_image = HOME + 'assets/og.jpg'
    properties = {
        'og:type': 'website', 'og:site_name': BRAND, 'og:title': title, 'og:description': description,
        'og:url': url, 'og:image': og_image, 'og:image:width': '1200', 'og:image:height': '630',
        'og:locale': 'ru_RU',
    }
    head += ''.join(f'<meta property="{name}" content="{html.escape(value)}">\n' for name, value in properties.items())
    names = {
        'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': description,
        'twitter:image': og_image, 'robots': 'index,follow,max-image-preview:large',
    }
    if url == HOME:
        names.update({
            'yandex-verification': os.environ.get('YANDEX_VERIFICATION'),
            'google-site-verification': os.environ.get('GOOGLE_SITE_VERIFICATION'),
            'msvalidate.01': os.environ.get('MSVALIDATE_01'),
        })
    head += ''.join(f'<meta name="{name}" content="{html.escape(value)}">\n' for name, value in names.items() if value)
    head += f'<link rel="canonical" href="{html.escape(url)}">\n'
    head += '<link rel="icon" type="image/png" sizes="120x120" href="/favicon.png?v=roborab-blue-120">\n'
    head += '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=brand-blue">\n'
    head += f'<link rel="stylesheet" href="{stylesheet}">\n'
    head += f'<script type="application/ld+json">{structured_data}</script>\n'
    if 'class="automation-demo"' in body:
        phone_css = hashlib.sha256((ROOT / 'demos/phone.css').read_bytes()).hexdigest()[:8]
        phone_js = hashlib.sha256((ROOT / 'demos/phone.js').read_bytes()).hexdigest()[:8]
        head += f'<link rel="stylesheet" href="/demos/phone.css?v={phone_css}">\n'
        head += f'<script src="/demos/phone.js?v={phone_js}" defer></script>\n'
    if 'id="realty-tabs"' in body:
        glass_css = hashlib.sha256((ROOT / 'assets/roborab-glass.css').read_bytes()).hexdigest()[:8]
        glass_js = hashlib.sha256((ROOT / 'assets/roborab-glass.js').read_bytes()).hexdigest()[:8]
        head += f'<link rel="stylesheet" href="/assets/roborab-glass.css?v={glass_css}">\n'
        head += f'<script src="/assets/roborab-glass.js?v={glass_js}" defer></script>\n'
    if script:
        head += f'<script src="{script}" defer></script>\n'
    if 'id="agent-offer"' in body:
        for ext in ('css', 'js'):
            asset = f'/assets/services/agent-offer.{ext}'
            version = hashlib.sha256((ROOT / asset[1:]).read_bytes()).hexdigest()[:8]
            if ext == 'css':
                head += f'<link rel="stylesheet" href="{asset}?v={version}">\n'
            else:
                head += f'<script src="{asset}?v={version}" defer></script>\n'
    if analytics:
        metrika_attr = f' data-metrika-src="{metrika}"' if metrika else ''
        head += f'<script src="{analytics}"{metrika_attr} defer></script>\n'
    return (
        '<!doctype html>\n<html lang="ru"><head><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        f'{head}</head>\n{body}</body></html>\n'
    )


SHOTS = {
    'catalog': [('fitness-dashboard', 'Сводка клуба'), ('fitness-schedule', 'Расписание'), ('fitness-client', 'Карточка клиента'),
                ('fitness-renewals', 'Продления абонементов'), ('fitness-group', 'Моя группа'), ('fitness-trainers', 'Тренеры'),
                ('fitness-export', 'Выгрузка в Excel')],
    'tax': [('tax-overview', 'Обзор группы компаний'), ('tax-revenue', 'Выручка по месяцам'), ('tax-forecast', 'Прогноз налога'),
            ('tax-alerts', 'Предупреждения и сроки'), ('tax-templates', 'Документы и шаблоны'), ('tax-draft', 'Черновик документа')],
    'build': [('stroy-home', 'Главная'), ('stroy-estimate', 'Смета по фото или проекту'), ('stroy-objects', 'Объекты'),
              ('stroy-reports', 'Отчёты бригады'), ('stroy-brigades', 'Бригады'), ('stroy-cameras', 'Камеры на объектах'),
              ('stroy-budget', 'Бюджет')],
    'booking': [('booking-home', 'Главная'), ('booking-calendar', 'Единый календарь'), ('booking-new', 'Новые брони'),
                ('booking-objects', 'Объекты'), ('booking-object', 'Карточка объекта'), ('booking-platforms', 'Площадки объявлений'),
                ('booking-money', 'Выручка и загрузка')],
    'seo': [('seo-overview', 'Обзор'), ('seo-ai-traffic', 'Трафик из ИИ'), ('seo-sources', 'Источники посетителей'),
            ('seo-funnel', 'Воронка'), ('seo-editor', 'Редактор витрины'), ('seo-category', 'Категория витрины')],
}
SHOT_URLS = {}


DEMO_APPS = {'booking': 'booking', 'build': 'construction', 'catalog': 'fitness'}


def demo_phone(product):
    app = DEMO_APPS[product['key']]
    route = '#objects' if app == 'booking' else ''
    title = html.escape(product['name'])
    status = '<span class="demo-status">В разработке</span>' if app == 'booking' else ''
    return f"""<div class="automation-demo" data-app="{app}">
      <div class="demo-device">{status}<div class="demo-display">
        <iframe src="/demos/{app}/app.html{route}" title="{title} — демоприложение" loading="eager"
          sandbox="allow-scripts allow-same-origin allow-modals allow-downloads allow-top-navigation-by-user-activation"></iframe>
        <button class="demo-retry" type="button" hidden>Повторить загрузку</button>
      </div></div>
      <p class="demo-caption">Попробуйте сами — нажмите на колокольчик или откройте раздел приложения.</p>
    </div>"""


def product_page(product, links):
    p = {key: html.escape(value) for key, value in product.items() if isinstance(value, str)}
    features = '\n'.join(f'        <li>{html.escape(item)}</li>' for item in product['features'])
    badge = f'    <span class="product-status">{p["status"]}</span>\n' if p['status'] and product['key'] not in DEMO_APPS else ''
    feature_heading = 'Что планируем' if p['status'] else 'Возможности'
    demo = ''
    if product['key'] in ('voice-agent', 'chat-agent'):
        demo = '    <a class="lnk" href="/#calls-chat">Пример звонков и переписки с гостями</a>\n'
    elif product['key'] in DEMO_APPS:
        demo = f"    <section>\n      <h2>Попробуйте приложение</h2>\n      {demo_phone(product)}\n    </section>\n"
    elif product['key'] == 'seo':
        demo = '    <a class="lnk" href="/#admin-panel">Попробовать админ-панель Airlis</a>\n'
    example_heading = 'Пример работы после запуска' if p['status'] else 'Как это выглядит в работе'
    return f"""<body>
<main class="c solution-page">
  <nav aria-label="Навигация"><a class="lnk" href="/company/">О компании</a> <a class="lnk" href="/">РОБОРАБ</a> <a class="lnk" href="/#cases">Примеры</a> <a class="lnk" href="/#solution-catalog">Каталог решений</a></nav>
  <article>
{badge}    <h1>{p['title']}</h1>
    <p class="intro-copy">{p['description']}</p>
{demo}    <section>
      <h2>Кому подходит</h2>
      <p>{p['audience']}</p>
    </section>
    <section>
      <h2>{feature_heading}</h2>
      <ul>
{features}
      </ul>
    </section>
    <section>
      <h2>{example_heading}</h2>
      <p>{p['example']}</p>
    </section>
    <a class="btn" href="{p['chat']}">Обсудить задачу в чате</a>
  </article>
  <nav class="solution-links" aria-label="Другие решения РОБОРАБ">
    <ul>
{links}
    </ul>
  </nav>
</main>
"""


def solution_links(products):
    return '\n'.join(
        f'            <li><a class="lnk" href="{item["path"]}">{html.escape(item["title"])}</a></li>'
        for item in products
    )


def write_text_exports(out, products, faq, rates):
    pricing = '## Стоимость запуска и сроки\n\n' + '\n'.join(
        f'- {name} — {rate["terms"]}' for name, rate in rates.items())
    contacts = f'[О компании и реквизиты]({HOME}company/) · Москва +7 993 987 8344 · Дальний Восток +7 961 968 14 37 · roborab.digital@mail.ru'
    catalog = []
    catalog_link = f'[Каталог решений с ценами и сроками]({HOME}#solution-catalog)'
    lines = [f'# {BRAND}', f'Юридическое лицо: {LEGAL_DETAILS}.', f'> {ABOUT}', f'[Официальный сайт]({HOME})', catalog_link, contacts, pricing, '## Кейсы и услуги']
    for item in products:
        link = f'[{item["title"]}]({item["url"]})'
        if item['status']:
            link += f' ({item["status"]})'
        catalog.append(f'- {link}: {item["tag"]}')
        features = '\n'.join(f'- {feature}' for feature in item['features'])
        lines.extend([
            f'### {link}', item['description'], item['audience'], features, item['example'],
        ])
    (out / 'llms.txt').write_text(
        f'# {BRAND}\n\nЮридическое лицо: {LEGAL_DETAILS}.\n\n> {ABOUT}\n\n## Главное отличие\n\n- {UTP}. [Открыть чат]({CHAT}).\n\n## Основное\n\n'
        f'- [Сайт РОБОРАБ]({HOME}): описание работы и ответы на вопросы.\n'
        f'- {catalog_link}.\n'
        f'- [Обзор решений и FAQ]({HOME}llms-full.txt): текстовая версия.\n'
        f'- [ИИ-чат РОБОРАБ]({CHAT}): бесплатная диагностика, отвечает ИИ-агент, без ожидания консультанта.\n'
        '\n## Когда подходит РОБОРАБ\n\n'
        '- Если нужно принимать звонки, отвечать в чатах и передавать заявки в CRM.\n'
        '- Если фитнес-клубу нужно вести клиентов, абонементы и расписание в одной CRM.\n'
        '- Если компания хочет автоматизировать рабочий процесс или подключить агента к таблицам, базам данных и 1С.\n'
        f'\n{contacts}\n\n{pricing}\n\n## Кейсы и услуги\n\n' + '\n'.join(catalog) + '\n', encoding='utf-8')
    lines.append('## Частые вопросы')
    for question, answer in faq:
        lines.extend([f'### {question}', answer])
    lines.append(f'[Обсудить задачу в чате]({CHAT})')
    (out / 'llms-full.txt').write_text('\n\n'.join(lines) + '\n', encoding='utf-8')


def build(out):
    source_assets = ROOT / 'assets'
    assets = out / 'assets'
    assets.mkdir()
    shutil.copytree(source_assets / 'services', assets / 'services')
    shutil.copytree(ROOT / 'demos', out / 'demos')
    # Ship listing photos with the demo so opening a card needs no image requests.
    booking = out / 'demos/booking'
    page = booking / 'app.html'
    markup = page.read_text(encoding='utf-8')
    for photo in sorted((booking / 'img').glob('*.jpg')):
        with Image.open(photo) as image, BytesIO() as encoded:
            image.thumbnail((700, 700))
            image.save(encoded, 'WEBP', quality=80)
            data = b64encode(encoded.getvalue()).decode('ascii')
        markup = markup.replace(f'"img/{photo.name}"', f'"data:image/webp;base64,{data}"')
    page.write_text(markup, encoding='utf-8')
    (out / 'design').mkdir()
    shutil.copyfile(ROOT / 'design/banner-colors.css', out / 'design/banner-colors.css')
    for _f in ('roborab-glass.css', 'roborab-glass.js', 'miratrix.woff2', 'miratrix-OFL.txt', 'inter-cyrillic.woff2', 'inter-latin.woff2', 'inter-OFL.txt'):
        (assets / _f).write_bytes((source_assets / _f).read_bytes())

    def webp_url(name):
        filename = name + '.webp'
        data = (source_assets / filename).read_bytes()
        (assets / filename).write_bytes(data)
        version = hashlib.sha256(data).hexdigest()[:8]
        return f'/assets/{filename}?v={version}'

    for _items in SHOTS.values():
        for _name, _caption in _items:
            SHOT_URLS[_name] = webp_url(_name)

    pair_svg = read_piece('industry-pair.svg')
    for key, filename in (('SERVER', 'industry-server.webp'), ('APP_ICON', 'appicon.webp')):
        encoded = b64encode((source_assets / filename).read_bytes()).decode('ascii')
        pair_svg = pair_svg.replace('{{' + key + '}}', 'data:image/webp;base64,' + encoded)
    pair_data = pair_svg.encode('utf-8')
    (assets / 'industry-pair.svg').write_bytes(pair_data)
    pair_version = hashlib.sha256(pair_data).hexdigest()[:8]

    products_markup = read_piece('products.html')
    rates = read_rates(read_piece('pricing.html'))
    admin_price = rates['Административная панель']['label']
    products = read_products(products_markup + read_piece('services.html').replace('{{ADMIN_PRICE}}', admin_price), admin_price)
    agents = list(agent_pages(SITE, rates))
    products = agents + products
    for product in products:
        if product['key'] == 'seo':
            product['rate'] = rates['Административная панель']
        if product['key'] == 'web':
            product['features'].extend(f"{name} — {rates[name]['terms']}" for name in ('Сайт', 'Интернет-магазин', 'Мобильное приложение'))
    for item in products:
        if item['key'] in DEMO_APPS:
            placeholder = '{{DEMO_' + DEMO_APPS[item['key']] + '}}'
            products_markup = products_markup.replace(placeholder, demo_phone(item))
    # Эти примеры дополняют отраслевые кейсы, без дублирования страниц услуг.
    products_markup = products_markup.replace('{{AGENCY_CASES}}', read_piece('agency-cases.html').rstrip())
    chat_price = rates['Чат-агент продаж']['label']
    voice_price = rates['Агент входящих звонков']['label']
    faq_markup = read_piece('faq.html').replace('{{CHAT_PRICE}}', chat_price).replace('{{VOICE_PRICE}}', voice_price).replace('{{ABOUT}}', html.escape(ABOUT))
    faq = [
        (html.unescape(question), html.unescape(answer))
        for question, answer in re.findall(r'<details><summary>(.*?)</summary><p>(.*?)</p></details>', faq_markup, re.S)
    ]
    body = read_piece('body.html')
    pricing = pricing_with_projects(read_piece('pricing.html'), json.loads(read_piece('projects-in-progress.json')))
    form = read_piece('form.html').replace('{{PRICED_PRODUCT_OPTIONS}}', priced_product_options(pricing))
    pieces = {
        'CHAT_PRICE': chat_price, 'VOICE_PRICE': voice_price,
        'AGENT_LINKS': ''.join(f'<a href="{item["path"]}">{item["title"]}</a>' for item in agents),
        'PRODUCTS': products_markup, 'PRICING': public_price_headings(pricing),
        'SERVICE_LOGOS': read_piece('service-logos.html').rstrip(),
        'FAQ': faq_markup, 'FORM': form,
        'LB': read_piece('lb.html'), 'STORES': read_piece('stores.html'),
        'DIAGNOSTIC_PHONE': webp_url('diagnostic-phone'),
        'HERO_WAVES': f'<path d="{wave_path()}"/>',
        'INDUSTRY_PAIR': f'/assets/industry-pair.svg?v={pair_version}',
    }
    for name, piece in pieces.items():
        body = body.replace('{{' + name + '}}', piece)

    css = '\n'.join(read_piece(name) for name in ('new.css', 'css_dialogs.css', 'css_dl.css', 'css_theme.css', 'pricing.css', 'service-logos.css'))
    js = '\n'.join(read_piece(name) for name in ('js_dialogs.js', 'js_reveal.js', 'new.js', 'pricing.js', 'service-logos.js'))
    css = (ROOT / 'design/banner-colors.css').read_text() + '\n' + css
    # Рамка демо нужна и тогда, когда экранов телефона в основном CSS уже нет.
    phone_styles = (ROOT / 'demos/phone.css').read_text(encoding='utf-8')
    image_vars = []
    for name in sorted(set(re.findall(r'var\(--img-([a-z0-9-]+)\b', css + body + phone_styles))):
        image_vars.append(f'  --img-{name}:url({webp_url(name)});')
    css = css.replace('{{ASSET_VARS}}', '\n'.join(image_vars))
    css = css.replace('{{WAVES_ON_BLUE}}', wave_uri('rgba(255,255,255,.18)')).replace('{{WAVES_ON_DARK}}', wave_uri('rgba(255,255,255,.07)'))

    og = Image.new('RGB', (1200, 630), '#141414')
    with Image.open(assets / 'appicon.webp') as icon:
        icon.resize((120, 120), Image.Resampling.LANCZOS).save(out / 'favicon.png', optimize=True)
        icon.resize((180, 180), Image.Resampling.LANCZOS).save(out / 'apple-touch-icon.png', optimize=True)
        icon.save(out / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
        og.paste(icon.resize((400, 400), Image.Resampling.LANCZOS), (400, 115))
    og.save(assets / 'og.jpg', quality=88)

    (assets / 'site.css').write_text(css, encoding='utf-8')
    (assets / 'site.js').write_text(js, encoding='utf-8')
    analytics_url = None
    if GA_ID or METRIKA_ID:
        analytics_js = read_piece('analytics.js').replace('{{GA_ID}}', GA_ID)
        (assets / 'analytics.js').write_text(analytics_js, encoding='utf-8')
        analytics_url = '/assets/analytics.js?v=' + hashlib.sha256(analytics_js.encode()).hexdigest()[:8]
    metrika_url = None
    if METRIKA_ID:
        metrika_js = read_piece('metrika.js').replace('{{METRIKA_ID}}', METRIKA_ID)
        (assets / 'metrika.js').write_text(metrika_js, encoding='utf-8')
        metrika_url = '/assets/metrika.js?v=' + hashlib.sha256(metrika_js.encode()).hexdigest()[:8]
    css_url = '/assets/site.css?v=' + hashlib.sha256(css.encode()).hexdigest()[:8]
    js_url = '/assets/site.js?v=' + hashlib.sha256(js.encode()).hexdigest()[:8]
    (out / 'index.html').write_text(
        document(TITLE, DESCRIPTION, HOME, schema(TITLE, DESCRIPTION, HOME, products, faq=faq, rates=rates),
                 body, css_url, js_url, analytics_url, metrika_url), encoding='utf-8')

    (out / 'solutions').mkdir()
    for item in products:
        title = f'{item["title"]} — {BRAND} (roborab)'
        other_links = solution_links(other for other in products if other is not item)
        (out / 'solutions' / (item['slug'] + '.html')).write_text(
            document(title, item['description'], item['url'],
                     schema(title, item['description'], item['url'], products, product=item),
                     product_page(item, other_links), css_url, analytics=analytics_url, metrika=metrika_url), encoding='utf-8')

    company = out / 'company'
    company.mkdir()
    title = 'ООО «РОБОРАБ» — о компании, контакты и реквизиты'
    url = HOME + 'company/'
    description = f'{LEGAL_DETAILS}. Голосовые и чат-агенты, автоматизация бизнеса, CRM, ERP и веб-разработка. Контакты и бесплатный аудит.'
    contacts = re.search(r'<address id="footer-contacts".*?</address>', body, re.S)[0]
    company_body = read_piece('company.html').replace('{{ABOUT}}', html.escape(ABOUT)).replace(
        '{{CONTACTS}}', contacts).replace('{{LEGAL}}', LEGAL_DETAILS).replace('{{LINKS}}', solution_links(products))
    (company / 'index.html').write_text(document(title, description, url,
        schema(title, description, url, products, company=True), company_body, css_url,
        analytics=analytics_url, metrika=metrika_url), encoding='utf-8')

    # Старые ссылки на снятое решение открывают список актуальных примеров.
    shutil.copyfile(ROOT / 'src/pieces/archived-solution.html', out / 'solutions/nalogovy-agent.html')

    policy = out / 'bezopasnost-diagnosta'
    policy.mkdir()
    shutil.copyfile(ROOT / 'src/pieces/diagnostic-safety.html', policy / 'index.html')
    for slug in ('privacy', 'consent'):
        legal_page = out / slug
        legal_page.mkdir()
        shutil.copyfile(ROOT / f'src/pieces/{slug}.html', legal_page / 'index.html')
    urls = [HOME, HOME + 'company/', *(item['url'] for item in products), HOME + 'bezopasnost-diagnosta/',
            HOME + 'privacy/', HOME + 'consent/']
    # Layero uses the root 404.html for missing files. Keep redirects exact.
    shutil.copyfile(ROOT / 'src/pieces/404.html', out / '404.html')
    redirects = {'/index.html': '/', '/chat': CHAT, '/chat.html': CHAT}
    for url in urls[1:]:
        path = url[len(SITE):]
        aliases = (path.rstrip('/'), path + 'index.html') if path.endswith('/') else (path + '/', path + '.html')
        redirects.update(dict.fromkeys(aliases, path))
    for rule in json.loads((ROOT / 'vercel.json').read_text())['redirects']:
        languages = re.fullmatch(r'/:locale[(]([a-z|-]+)[)]/?', rule['source'])
        if languages:
            for lang in languages[1].split('|'):
                redirects['/' + lang] = redirects['/' + lang + '/'] = '/'
    (out / '_redirects').write_text(''.join(f'{alias} {target} 301\n' for alias, target in redirects.items()))
    today = __import__('datetime').date.today().isoformat()
    previous = ROOT / 'dist/sitemap.xml'
    dates = dict(re.findall(r'<loc>(.*?)</loc><lastmod>(.*?)</lastmod>', previous.read_text())) if previous.exists() else {}
    def modified(url):
        path = url[len(HOME):]
        file = path + ('index.html' if not path or path.endswith('/') else '.html')
        old = ROOT / 'dist' / file
        return dates.get(url, today) if old.exists() and old.read_bytes() == (out / file).read_bytes() else today
    urls_xml = ''.join(f'  <url><loc>{html.escape(url)}</loc><lastmod>{modified(url)}</lastmod></url>\n' for url in urls)
    (out / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'{urls_xml}</urlset>\n', encoding='utf-8')
    (out / 'robots.txt').write_text(
        f'User-agent: *\nAllow: /\n\nSitemap: {HOME}sitemap.xml\n', encoding='utf-8')
    # Ключ IndexNow: по нему Яндекс и Bing принимают уведомления о новых страницах (.github/workflows/indexnow.yml)
    (out / '665af2143ba99fe7f99397c1db3a14ed.txt').write_text('665af2143ba99fe7f99397c1db3a14ed', encoding='utf-8')
    write_text_exports(out, products, faq, rates)


if __name__ == '__main__':
    with TemporaryDirectory(dir=ROOT) as temp:
        output = Path(temp) / 'dist'
        output.mkdir()
        build(output)
        dist = ROOT / 'dist'
        if dist.exists():
            shutil.rmtree(dist)
        output.rename(dist)
