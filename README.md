# Хатм — трекер чтения Корана по парам

PWA: 30 пар (джузов), несколько хатмов, даты прочтения, резервная копия JSON.

## Устройство
- `public/` — сайт: `index.html`, `manifest.json`, иконки.
- `netlify.toml` — Netlify публикует папку `public` без сборки.

Данные хранятся только на телефоне (localStorage, ключи `quran-cycles-v2`, `quran-dates-v3`, `quran-active-v2`).
Ключи менять нельзя — иначе отметки пропадут.

## Деплой
Netlify → Add new site → Import an existing project → GitHub → `russhmidt/khatm` → Deploy.
Затем Site configuration → Change site name → `khatm-para`.
