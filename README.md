# Крис — стилист (Telegram Mini App)

Мини-приложение для @kris_stylist_bot: страница Крис, услуги и новогодняя рулетка образов с подарком −10%.

## Запуск локально

```sh
npm install
npm run dev     # http://localhost:5173/?startapp=roulette — Telegram подменяется моком
npm test
```

## Деплой

Каждый push в `main` собирает приложение и публикует его на GitHub Pages
(`.github/workflows/pages.yml`, база `/kris-stylist/`):
https://ushklianik.github.io/kris-stylist/

Этот URL указывается в BotFather → Bot Settings → Configure Mini App.
