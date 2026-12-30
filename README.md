# XPprod

[Открыть сайт](https://xpproduction.github.io/XpProd/)

Сайт студии работает на GitHub Pages из корня ветки `main`. Для локального просмотра откройте `index.html`. Сборка не требуется.

## Разделы

- [Работы](https://xpproduction.github.io/XpProd/#works)
- [Съёмка](https://xpproduction.github.io/XpProd/#works-horizontal)
- [Reels](https://xpproduction.github.io/XpProd/#works-reels)
- [Монтаж](https://xpproduction.github.io/XpProd/#works-editing)
- [Услуги](https://xpproduction.github.io/XpProd/#services)
- [О студии](https://xpproduction.github.io/XpProd/#about)
- [Контакты](https://xpproduction.github.io/XpProd/#contact)

## Как обновить работы

Добавьте строку в `films.js` по образцу соседних. Поля идут в порядке ID на Vimeo, название, категория, хеш ссылки Vimeo для видео с доступом по ссылке. Для общедоступного ролика оставьте последнее поле пустым. Положите обложку в `assets/thumbs/vimeo-ID.webp`, подставив числовой ID. Первые семь работ попадают в плеер на рабочем столе.

Плеер загружается с Vimeo только после выбора видео. Для ссылки на конкретную работу используйте кнопку с цепочкой в плеере. Для просмотра нужен доступ к Vimeo.

## Структура

- `index.html` содержит разметку и значки.
- `studio.css` задаёт оформление и адаптацию под экран.
- `studio.js` управляет окнами, меню, навигацией, галереей и плеером.
- `assets` содержит локальные изображения и шрифт Onest. Лицензия шрифта лежит в `assets/Onest-LICENSE.txt`.

При переносе на другой адрес обновите метаданные в `index.html`, `robots.txt`, `sitemap.xml` и `site.webmanifest`.
