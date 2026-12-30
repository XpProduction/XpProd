# XPprod

[XPprod — видеопродакшн в Екатеринбурге](https://xpproduction.github.io/XpProd/)

Сайт студии работает на GitHub Pages из корня ветки `main`. Для локального просмотра откройте `index.html`. Готовые HTML-файлы находятся в репозитории. После изменения `index.html` или `films.js` запустите `python _build.py` и сохраните обновлённые страницы и `sitemap.xml` в том же коммите.

## Разделы

- [Работы](https://xpproduction.github.io/XpProd/works.html)
- [Съёмка](https://xpproduction.github.io/XpProd/works.html#works-horizontal)
- [Reels](https://xpproduction.github.io/XpProd/works.html#works-reels)
- [Монтаж](https://xpproduction.github.io/XpProd/works.html#works-editing)
- [Услуги](https://xpproduction.github.io/XpProd/services.html)
- [О студии](https://xpproduction.github.io/XpProd/about.html)
- [Контакты](https://xpproduction.github.io/XpProd/contact.html)

## Как обновить работы

Добавьте строку в `films.js` по образцу соседних. Поля идут в порядке ID на Vimeo, название, категория, хеш ссылки Vimeo для видео с доступом по ссылке. Для общедоступного ролика оставьте последнее поле пустым. Положите обложку в `assets/thumbs/vimeo-ID.webp`, подставив числовой ID. Первые семь работ попадают в плеер на рабочем столе.

Плеер загружается с Vimeo только после выбора видео. Для ссылки на конкретную работу используйте кнопку с цепочкой в плеере. Для просмотра нужен доступ к Vimeo.

## Структура

- `index.html` содержит разметку и значки.
- `studio.css` задаёт оформление и адаптацию под экран.
- `studio.js` управляет окнами, меню, навигацией, галереей и плеером.
- `assets` содержит локальные изображения и шрифт Onest. Лицензия шрифта лежит в `assets/Onest-LICENSE.txt`.

При смене адреса обновите `index.html`, `studio.js`, `_build.py`, `robots.txt`, `site.webmanifest` и пересоберите страницы. Старые ссылки с `#works`, `#services`, `#about`, `#contact` и `#video-…` поддерживаются.

## Направления съёмки и монтажа

В [каталоге услуг](https://xpproduction.github.io/XpProd/services.html) у каждого направления есть отдельная страница. Тексты, примеры из портфолио и ссылки на смежные услуги хранятся в `_services.json`. Для новой услуги задайте уникальный ключ латинскими буквами без дефисов. Поле `examples` содержит идентификаторы работ из `films.js`, а `related` содержит ключи других услуг. После правок запустите `python _build.py` и опубликуйте собранные HTML-файлы и обе карты сайта.

[Карта сайта](https://xpproduction.github.io/XpProd/sitemap.xml) и её текстовая версия содержат только страницы студии. Файл с ключом IndexNow публикуется в каталоге сайта. При отправке URL указывайте полный путь к нему в `keyLocation`.
