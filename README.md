# [XP Prod — видеопродакшн в Екатеринбурге](https://xpproduction.github.io/XpProd/)

Снимаем рекламу, производство, интервью и короткие ролики. Монтируем видео из ваших материалов, делаем графику и анимацию.

**[Посмотреть портфолио](https://xpproduction.github.io/XpProd/works.html) · [Выбрать услугу](https://xpproduction.github.io/XpProd/services.html) · [Обсудить проект](https://xpproduction.github.io/XpProd/contact.html)**

| [Фильмы о производстве](https://xpproduction.github.io/XpProd/production.html) | [Корпоративное видео](https://xpproduction.github.io/XpProd/corporate.html) | [Монтаж](https://xpproduction.github.io/XpProd/montazh.html) |
|---|---|---|
| [![ТИЗОЛ](assets/thumbs/vimeo-1246644199.webp)](https://xpproduction.github.io/XpProd/works.html#video-1246644199) | [![Екатеринбургский монетный завод](assets/thumbs/vimeo-1246644232.webp)](https://xpproduction.github.io/XpProd/works.html#video-1246644232) | [![Вечер за столом](assets/thumbs/vimeo-1246652220.webp)](https://xpproduction.github.io/XpProd/works.html#video-1246652220) |

Понравилась работа? Нажмите «Хочу похожее» в плеере. Откроется Telegram с черновиком сообщения и ссылкой на выбранный ролик.

<details>
<summary>Документация сайта</summary>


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

## Защита и доступность

После правок в `studio.js`, `films.js`, `index.html` или `_services.json` выполните `python _build.py`. Сборщик добавляет код из `studio.js` и данные фильмов в каждую страницу, пересчитывает контрольную сумму для Content Security Policy. Не редактируйте блок между `app:start` и `app:end` вручную. Сохраняйте сгенерированные страницы и исходники в одном коммите.

Файл `availability.js` обслуживает только известные адреса студии в `/XpProd/`. Если посетитель ранее открыл сайт и браузер активировал Service Worker, он получит страницу с контактами при обрыве связи, тайм-ауте, ответе 429 или 5xx. При открытии сайт всегда сначала обращается к сети. Обработчик не записывает ответы и данные посетителей в кэш. Для проверки используйте HTTPS или локальный сервер на localhost в родительской папке. При изменении адресов страниц или телефона обновите также `availability.js`.

Для восстановления используйте последний проверенный коммит. При необходимости отмените ошибочную публикацию через `git revert`, проверьте результат локально и отправьте обычный коммит в `main`. После публикации проверьте главную страницу, контакты, видео и переход по прямой ссылке на работу.

При смене адреса обновите `index.html`, `studio.js`, `_build.py`, `robots.txt`, `site.webmanifest` и пересоберите страницы. Старые ссылки с `#works`, `#services`, `#about`, `#contact` и `#video-…` поддерживаются.

## Направления съёмки и монтажа

В [каталоге услуг](https://xpproduction.github.io/XpProd/services.html) у каждого направления есть отдельная страница. Тексты, примеры из портфолио и ссылки на смежные услуги хранятся в `_services.json`. Для новой услуги задайте уникальный ключ латинскими буквами без дефисов. Поле `examples` содержит идентификаторы работ из `films.js`, а `related` содержит ключи других услуг. После правок запустите `python _build.py` и опубликуйте собранные HTML-файлы и обе карты сайта.

[Карта сайта](https://xpproduction.github.io/XpProd/sitemap.xml) и её текстовая версия содержат только страницы студии. Файл с ключом IndexNow публикуется в каталоге сайта. При отправке URL указывайте полный путь к нему в `keyLocation`.

</details>
