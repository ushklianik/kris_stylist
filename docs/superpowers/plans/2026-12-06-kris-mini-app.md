# Крис · стилист Mini App — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mini App для `@kris_stylist_bot`: личная страница Крис + новогодняя рулетка образа с личным промокодом −10%.

**Architecture:** Две фазы.
- **Фаза 1 (Tasks 1–7):** статичный фронт Vite + React + TS на GitHub Pages. Данные хранятся в `Telegram.WebApp.CloudStorage` через слой `src/data/`, у которого есть интерфейс `Store`. Промокод детерминированный: `codeFor(tgId)`.
- **Фаза 2 (Tasks 8–13, ждёт доступа к Serverless):** бэкенд tgcloud (`endpoints/`, `handlers/`, SQLite). Фронт меняет реализацию `Store` на эндпоинты с тем же контрактом и переносит данные из CloudStorage.

Общий для фронта и бэкенда код (`looks.js`, `promo.js`) лежит в `tgcloud/lib/` и написан на чистом JS.

**Tech Stack:** Node 26 (есть `node:sqlite`), Vite, React 19, TypeScript, Vitest + Testing Library (jsdom), `@fontsource/prata`, `@fontsource/manrope`, GitHub Actions → Pages. Фаза 2: `@tgcloud/cli` 0.2.x.

**Spec:** `docs/superpowers/specs/2026-12-06-kris-mini-app-design.md` (+ дизайн `design/*.dc.html`)

## Global Constraints

- Пользовательский текст только по-русски. Исключения: «Standard», «Premium». «Shopping-лист» из дизайна → «Шопинг-лист». В остальном копирайт брать дословно из `design/*.dc.html`.
- Обращение на «ты». Цены услуг не показывать. Школа «Арт-мода» — как в дизайне.
- Скидка: 10%, до `2027-01-31` включительно по Минску (UTC+3). Код: `KRIS-` + 4 символа из `ABCDEFGHJKMNPQRSTUVWXYZ23456789`.
- Username Крис: `kristina_shklianik`. Админы бота (фаза 2): `kristina_shklianik`, `vlad_shklianik`. Бот: `kris_stylist_bot`.
- Цвета: бордо `#6B1426`, тёмное бордо `#5A1220`, hover `#4A0D1A`, айвори `#F4EEE6`, текст `#2A0A12`, вторичный `#6E5A5E`. Шрифты: Prata + Manrope (400/500/600), self-hosted через `@fontsource`, без Google Fonts.
- Репозиторий публичный: никаких токенов и секретов в коде. `.tgcloud/` всегда в `.gitignore`. Токены не вставлять в чат.
- Vite `base` берётся из `VITE_BASE`: для Pages `/kris-stylist/`, для tgcloud `/`. Все пути к картинкам строить через `import.meta.env.BASE_URL`.
- Фаза 2, код бэкенда: чистый JS ES modules только в `tgcloud/`; импортировать можно лишь `sdk`, `sdk/*` и файлы внутри `tgcloud/` (относительные импорты с `.js`). Никаких npm-пакетов, `Buffer`, файловой системы, `.references()`. Не добавлять `X-Frame-Options` / `frame-ancestors`, ничего не класть в `public/api/`.

## Review Focus

1. **У пользователя нет username.** «@ник · Рулетка образа Крис», «Твой код · @ник» и уведомление админам используют `first_name`. Тесты: Task 5, Task 10.
2. **Mini App открыт вне Telegram или без initData.** Вместо падения показывается экран «Открой в Telegram». Тест: Task 2.
3. **Ошибка CloudStorage или эндпоинта при сохранении или открытии подарка.** Результат на экране не теряется, показывается «Не получилось, попробуй ещё раз» с повтором. Тесты: Task 5, Task 6.
4. **Перекрутка после открытия подарка.** Код не меняется, в фазе 2 у админов не появляется второе уведомление. Тесты: Task 3, Task 10.
5. **Старый клиент Telegram без CloudStorage (< 6.9).** `localStore` откатывается на `localStorage`. Тест: Task 3.
6. **Переезд на Serverless.** Код, выданный в фазе 1, остаётся тем же и проходит `/check`. Тест: Task 9, Task 12.

---

# Фаза 1 — GitHub Pages

### Task 1: Каркас репозитория

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `.gitignore`, `test/smoke.test.ts`
- Keep: `tgcloud/lib/looks.js`, `public/looks/*.webp` (уже есть)

**Interfaces:**
- Produces: `npm run dev`, `npm run build` (→ `dist/`), `npm test` (vitest).

- [ ] **Step 1:** `git init`. Создать `.gitignore`: `node_modules`, `dist`, `.tgcloud`, `dev/.data`, `looks/`, `services/`, `photo_*.jpeg`, `looks-review.jpg`, `about.me`, `.DS_Store`. Оригиналы фото в публичный репо не попадают.
- [ ] **Step 2:** Добавить Vite + React + TS + Vitest (jsdom, `@testing-library/react`), `@fontsource/prata`, `@fontsource/manrope`. В `vite.config.ts` задать `base: process.env.VITE_BASE ?? '/'`. В `index.html` подключить `https://telegram.org/js/telegram-web-app.js` (без Google Fonts). `tsconfig` с `allowJs`: фронт импортирует `tgcloud/lib/*.js`.
- [ ] **Step 3:** Написать тест `test/smoke.test.ts`:
  - `LOOKS.length === 27`, все `id` уникальны;
  - для каждого `id` есть файл `public/looks/<id>.webp`;
  - ни одно `name` не содержит латиницу (`/[A-Za-z]/`).
- [ ] **Step 4:** Запустить `npm test`, ожидается PASS. Запустить `VITE_BASE=/kris-stylist/ npm run build`, ожидается `dist/index.html` с путями `/kris-stylist/…` и `dist/looks/look-01.webp`.
- [ ] **Step 5:** Сделать коммит `chore: scaffold vite project`.

### Task 2: Мост к Telegram и dev-мок

**Files:**
- Create: `src/tg/telegram.ts`, `src/tg/devMock.ts`, `test/telegram.test.ts`
- Modify: `src/main.tsx` (в DEV без `initData` вызывать `installDevMock()`)

**Interfaces:**
- `telegram.ts`:
  - `getWebApp(): WebApp | null` — null, если нет `window.Telegram?.WebApp?.initData`;
  - `currentUser(): {id, first_name, username?} | null`, `startParam(): string | null`;
  - `cloudGet(key): Promise<string | null>`, `cloudSet(key, value): Promise<void>` — промис-обёртки над `CloudStorage.getItem/setItem` (ошибка колбэка → reject). Если `!isVersionAtLeast('6.9')` или нет `CloudStorage`, используется `localStorage` с префиксом `kris:`;
  - `openKrisChat()` → `openTelegramLink('https://t.me/kristina_shklianik')`;
  - `shareLookToStory(photoUrl, text)`, `canShareToStory()` (`isVersionAtLeast('7.8')` и есть `shareToStory`);
  - `setChrome(color)` — header и background color;
  - `setupApp()` — `ready()`, `expand()`, `disableVerticalSwipes()`.
- `devMock.ts`: `installDevMock(user = {id: 1, first_name: 'Аня', username: 'anya_test'})` — фейковый `WebApp` с `initData`, `CloudStorage` на `localStorage`, `BackButton`, `openTelegramLink` → `console.log`.
- Экран `NotInTelegram` (создаётся в Task 4) показывается, если `getWebApp()` null и не DEV.

- [ ] **Step 1:** Тесты:
  - (Review Focus 2) `getWebApp()` → null при пустом `initData`;
  - `cloudSet`, затем `cloudGet` на фейковом CloudStorage возвращает значение;
  - ошибка в колбэке → reject;
  - (Review Focus 5) при версии `6.0` используется `localStorage`.
- [ ] **Step 2:** Запустить тесты, ожидается FAIL.
- [ ] **Step 3:** Реализовать `telegram.ts`, `devMock.ts`.
- [ ] **Step 4:** Запустить тесты, ожидается PASS.
- [ ] **Step 5:** Сделать коммит `feat: telegram bridge and dev mock`.

### Task 3: Слой данных и промокоды

**Files:**
- Create: `tgcloud/lib/promo.js`, `tgcloud/lib/display.js`, `src/data/store.ts`, `src/data/localStore.ts`, `src/data/index.ts`, `test/promo.test.ts`, `test/localStore.test.ts`

**Interfaces:**
- `promo.js` (общий для фронта и бэкенда, чистый JS):
  - `PROMO_PERCENT = 10`, `PROMO_VALID_UNTIL = '2027-01-31'`;
  - `codeFor(tgId: number): string` — FNV-1a 32-bit от строки `kris:${tgId}`, 4 символа алфавита (число по основанию 31). Детерминированный;
  - `generateCode(rand = Math.random)` — случайный, нужен для коллизий в фазе 2;
  - `isPromoActive(now: Date): boolean` — true до `2027-01-31T21:00:00Z` (не включая).
- `display.js`: `displayName(user)` → `@username`, без username — `first_name`.
- `store.ts` — контракт, одинаковый для обеих фаз:
  ```ts
  type LookResult = { lookId: string; name: string };
  type Promo = { code: string; validUntil: string; percent: number };
  interface Store {
    getMe(): Promise<{ result: LookResult | null; promo: Promo | null }>;
    saveResult(lookId: string): Promise<LookResult>;          // 'UNKNOWN_LOOK'
    revealDiscount(): Promise<Promo>;                          // 'NO_RESULT' | 'PROMO_ENDED'
  }
  class StoreError extends Error { code: string }
  ```
- `localStore.ts`: `createLocalStore(user, now = () => new Date())` на `cloudGet/cloudSet`. Ключи: `result` = `{lookId, spins, updatedAt}`, `promo` = `{code, lookId, createdAt}` (JSON, время в unix-секундах).
  - `revealDiscount`: без результата → `NO_RESULT`. Если промо уже есть, вернуть его, даже после окончания акции. Если акция кончилась → `PROMO_ENDED`. Иначе создать промо с `codeFor(user.id)` и текущим `lookId`.
- `index.ts`: `getStore(): Store` — в фазе 1 всегда `localStore`.

- [ ] **Step 1:** Тесты `test/promo.test.ts`:
  - `codeFor(123)` дважды даёт одно и то же значение, и оно проходит `/^KRIS-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/`;
  - на id 1..2000 меньше 10 коллизий;
  - `generateCode(() => 0) === 'KRIS-AAAA'`;
  - `isPromoActive(new Date('2027-01-31T20:59:59Z'))` === true;
  - `isPromoActive(new Date('2027-01-31T21:00:00Z'))` === false.
- [ ] **Step 2:** Тесты `test/localStore.test.ts` (фейковый CloudStorage):
  - новый юзер → `{result:null, promo:null}`;
  - `saveResult('look-07')` → name `'Курочка в фольге'`;
  - `saveResult('look-99')` → `UNKNOWN_LOOK`;
  - `revealDiscount` без результата → `NO_RESULT`;
  - (Review Focus 4) reveal → saveResult другого образа → reveal: код тот же и равен `codeFor(id)`;
  - после `2027-02-01` у нового юзера → `PROMO_ENDED`, а у юзера с уже выданным промо код возвращается.
- [ ] **Step 3:** Запустить тесты, ожидается FAIL.
- [ ] **Step 4:** Реализовать.
- [ ] **Step 5:** Запустить тесты, ожидается PASS.
- [ ] **Step 6:** Сделать коммит `feat: data store on cloud storage and promo codes`.

### Task 4: Оболочка, навигация и страницы Крис

**Files:**
- Create:
  - `src/nav.tsx`, `src/theme.css`, `src/components/` (Button, Card, ScreenHeader);
  - `src/screens/Home.tsx`, `About.tsx`, `Services.tsx`, `SvcRevision.tsx`, `SvcCapsule.tsx`, `SvcOffline.tsx`, `NotInTelegram.tsx`;
  - `public/kris.webp`, `public/services/*.webp`;
  - `test/nav.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- `nav.tsx`:
  - `type Screen = 'home'|'about'|'services'|'svc-revision'|'svc-capsule'|'svc-offline'|'roulette'|'spin'|'result'|'gift'`;
  - `useNav()` → `{screen, push(s), pop(), replace(s)}`;
  - Telegram `BackButton` виден при глубине стека > 1 и вызывает `pop`.
- Если `startParam() === 'roulette'`, стартовый экран — `roulette`, а стек `['home','roulette']` (кнопка «Назад» ведёт на главную).
- `NotInTelegram`: «Открой эту страницу в Telegram: @kris_stylist_bot».
- Вёрстка и тексты 1:1 по `design/Main|About|Services|SvcRevision|SvcCapsule|SvcOffline.dc.html`:
  - все «Записаться», «Договориться о встрече» и «Написать Крис» ведут в `openKrisChat()`;
  - карточка «Рулетка образа» → `push('roulette')`.
- Фото:
  - `photo_2026-12-05 23.39.11.jpeg` → `public/kris.webp` (480px), используется на Home и About;
  - в дизайне три слота услуг: карточка «Ревизия» в Services + Ревизия Premium (один снимок), Ревизия Standard, карточка «Капсула» в Services + SvcCapsule (один снимок). Сопоставить с файлами в `services/`, открыв канвас; лишнее фото не используется;
  - конвертировать Pillow в `public/services/revision-premium.webp`, `revision-standard.webp`, `capsule.webp` (1080px).
- `setChrome('#F4EEE6')` на светлых экранах. При старте вызвать `setupApp()`.

- [ ] **Step 1:** Тест `test/nav.test.tsx`:
  - Home показывает «Рулетка образа», «Обо мне», «Мои услуги», «Написать Крис»;
  - клик «Мои услуги» → виден «Онлайн из любого города или вживую в Минске и Гомеле.»;
  - `pop()` возвращает на Home;
  - в SvcRevision переключатель Standard/Premium меняет кнопку «Записаться на …»;
  - при `startParam = 'roulette'` открывается рулетка, `pop()` ведёт на Home;
  - в DOM нет «Shopping».
- [ ] **Step 2:** Запустить тест, ожидается FAIL.
- [ ] **Step 3:** Сверстать экраны.
- [ ] **Step 4:** Запустить тест, ожидается PASS. Сравнить в `npm run dev` (ширина 390) с канвасом.
- [ ] **Step 5:** Сделать коммит `feat: home, about and services screens`.

### Task 5: Рулетка — вход, диско-шар, вращение, результат

**Files:**
- Create:
  - `src/roulette/pick.ts`, `src/roulette/discoBall.ts`;
  - `src/roulette/DiscoBall.tsx`, `src/roulette/WhiteTree.tsx`;
  - `src/screens/RouletteStart.tsx`, `Spin.tsx`, `Result.tsx`;
  - `src/roulette/useRoulette.ts`;
  - `test/pick.test.ts`, `test/discoBall.test.ts`, `test/result.test.tsx`

**Interfaces:**
- `pick.ts`: `pickLook(prevId: string | null, rand = Math.random): Look` — никогда не возвращает `prevId`.
- `discoBall.ts`:
  - `buildTiles(rows = 18): Tile[]` — `Tile = {lat, lon, size}`, сетка по широтам, число плиток в ряду ∝ `cos(lat)`;
  - `projectTile(t, rotation, r)` → `{x, y, w, h, visible, shade}`:
    - поворот вокруг вертикальной оси, `lon' = lon + rotation`;
    - `visible = cos(lat)·cos(lon') > 0`;
    - `x = r·cos(lat)·sin(lon')`, `y = −r·sin(lat)`;
    - ширина сжимается на `cos(lon')`;
    - `shade` зависит от нормали к свету сверху-слева.
- `DiscoBall.tsx`: canvas с devicePixelRatio, плитки серебряной гаммы (`#A5A5A9`…`#F8F8FC`) и редкие блики. Проп `speed`: на входе медленно, при вращении быстро с замедлением. Уважает `prefers-reduced-motion`.
- `useRoulette()` → `{state, result, spin(), error, retry()}`, работает через `getStore()`:
  - при старте вызывает `getMe`. Если результат уже есть, вход ведёт сразу на «Результат»;
  - `prevId` для `pickLook` — последний сохранённый `lookId` (из `getMe` или из последнего `spin`);
  - `spin()` = `pickLook` → экран Spin минимум 2.4 с, параллельно `saveResult` → Result;
  - фото выбранного образа предзагружается во время вращения.
- Result:
  - текст дословно из `design/Result.dc.html`, «Твой образ на Новый год»;
  - строка `{displayName} · Рулетка образа Крис` (Review Focus 1);
  - карточка «Подарок от Крис» → `push('gift')`;
  - «Перекрутить» → `spin()`;
  - «В сторис» показывается только при `canShareToStory()` и вызывает `shareLookToStory(absUrl(photo), text)`, где `absUrl` = `new URL(BASE_URL + 'looks/<id>.webp', location.href)`;
  - текст истории: `Мой образ на Новый год — «{name}». Крути свой: t.me/kris_stylist_bot?startapp=roulette`.
- Ошибка `saveResult` (Review Focus 3): Result показывает образ и плашку «Не получилось сохранить, попробуй ещё раз» с кнопкой повтора. Переход в подарок заблокирован до успешного сохранения.
- Тёмные экраны: `setChrome('#5A1220')`.

- [ ] **Step 1:** Тесты:
  - `pickLook('look-01', () => 0)` ≠ `look-01`;
  - 500 вызовов ни разу не повторяют предыдущий;
  - `projectTile({lat:0, lon:0}, 0, 100)` → `visible: true`, `x ≈ 0`;
  - при `rotation = π` та же плитка `visible: false`;
  - при `rotation = 0.1` x растёт (плитка едет по долготе);
  - `result.test.tsx`:
    - у юзера без username виден `first_name`;
    - при reject `saveResult` видна плашка ошибки, кнопка подарка неактивна;
    - при сохранённом `look-05` следующий `spin` с `rand = () => ...` не даёт `look-05`.
- [ ] **Step 2:** Запустить тесты, ожидается FAIL.
- [ ] **Step 3:** Реализовать `pick.ts`, `discoBall.ts`, `useRoulette.ts` и экраны по `design/RouletteStart|Spin|Result.dc.html`.
- [ ] **Step 4:** Запустить тесты, ожидается PASS. В `npm run dev` проверить на глаз, что вращение шара выглядит объёмным.
- [ ] **Step 5:** Сделать коммит `feat: roulette flow with 3d disco ball`.

### Task 6: Подарок — стёрка и промокод

**Files:**
- Create: `src/gift/scratch.ts`, `src/gift/ScratchCard.tsx`, `src/screens/Gift.tsx`, `test/scratch.test.ts`, `test/gift.test.tsx`

**Interfaces:**
- `scratch.ts`: `clearedRatio(alpha: Uint8ClampedArray, step = 4): number` — доля пикселей с alpha < 32.
- `ScratchCard`:
  - canvas-фольга `#D9DCE0` / `#B9BDC3` в полоску (по `design/GiftScratch.dc.html`) поверх содержимого;
  - стирание пальцем через `destination-out`, кисть 28px, pointer events, `touch-action: none`;
  - при `clearedRatio ≥ 0.5` фольга плавно исчезает и вызывается `onRevealed()`;
  - если промо уже было выдано раньше, фольги нет, код виден сразу.
- `Gift`:
  - при открытии вызывает `getStore().revealDiscount()`;
  - под фольгой «−10%» и «на услуги Крис · до 31 января»;
  - ниже «Твой код · {displayName}», код, «Действует до 31 января», кнопка «Написать Крис», «Код привязан к твоему аккаунту»;
  - `PROMO_ENDED` → «Акция завершилась 31 января. Напиши Крис — что-нибудь придумаем» и «Написать Крис»;
  - любая другая ошибка → «Не получилось открыть подарок» и «Попробовать ещё раз» (Review Focus 3).

- [ ] **Step 1:** Тесты:
  - `clearedRatio` на полностью прозрачном массиве = 1, на непрозрачном = 0;
  - `gift.test.tsx`: мок `revealDiscount` → в DOM `KRIS-7F3A`;
  - reject → видна кнопка повтора, повтор вызывает `revealDiscount` ещё раз;
  - `PROMO_ENDED` → текст про завершение акции.
- [ ] **Step 2:** Запустить тесты, ожидается FAIL.
- [ ] **Step 3:** Реализовать `scratch.ts`, `ScratchCard.tsx`, `Gift.tsx`.
- [ ] **Step 4:** Запустить тесты, ожидается PASS. Прогнать весь поток в `npm run dev`: крутить → результат → подарок → стереть → код. Перекрутить → в подарке тот же код.
- [ ] **Step 5:** Сделать коммит `feat: scratch gift with personal promo code`.

### Task 7: Публикация на GitHub Pages и запуск

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md` (коротко: как запустить, как задеплоить)

- [ ] **Step 1:** Написать `.github/workflows/pages.yml`:
  - триггеры: push в `main` и ручной запуск;
  - `npm ci && npm test && VITE_BASE=/kris-stylist/ npm run build`;
  - `actions/upload-pages-artifact` (`dist`) → `actions/deploy-pages`.
- [ ] **Step 2:** **Спросить владельца перед публикацией.** Затем выполнить `gh repo create ushklianik/kris-stylist --public --source . --push` и включить Pages (Source: GitHub Actions) через `gh api`.
- [ ] **Step 3:** Дождаться зелёного workflow. Открыть `https://ushklianik.github.io/kris-stylist/` в браузере, ожидается экран «Открой в Telegram».
- [ ] **Step 4:** Владелец в BotFather:
  - Bot Settings → Configure Mini App → Enable Main Mini App, URL Pages;
  - Menu Button «Открыть» с тем же URL;
  - `/setuserpic` — фото Крис, `/setdescription` — описание.
- [ ] **Step 5:** QA на iPhone и Android:
  - открыть через меню бота и через `t.me/kris_stylist_bot?startapp=roulette`;
  - главная, услуги;
  - рулетка ×3, подряд без повторов;
  - закрыть и открыть приложение: результат на месте;
  - подарок, стереть фольгу;
  - перекрутить → код тот же;
  - «В сторис».

---

# Фаза 2 — Telegram Serverless (ждёт доступа из waitlist)

Перед началом: владелец сам запускает `! npx tgcloud login`.

### Task 8: Каркас tgcloud, схема БД и локальный шим SDK

**Files:**
- Create: `tgcloud.jsonc`, `AGENTS.md`, `docs/tgcloud-sdk.md`, `docs/sdk-notes.md`, `tgcloud/schema.js`, `dev/schema.sql`, `dev/sdk-shim/index.js`, `dev/sdk-shim/db.js`, `test/schema.test.ts`
- Modify: `package.json` (devDependency `@tgcloud/cli`, скрипт `deploy` = `VITE_BASE=/ npm run build && tgcloud push`), `vite.config.ts` (алиасы `sdk` → `dev/sdk-shim/index.js`, `sdk/db` → `dev/sdk-shim/db.js`)

**Interfaces:**
- Шим повторяет `docs/sdk-notes.md`:
  - `sql` — template tag, возвращает `{ text, params }`;
  - `db.get(q)` → строка или `undefined`; `db.all(q)` → строки; `db.run(q)` → `{ rowsAffected, lastInsertRowid }`;
  - `api` — Proxy: `api.<method>(params)` пишет `{method, params}` в `api.__calls` и возвращает `api.__next[method] ?? {}`. Если задан `api.__fail[method]`, бросает `BotApiError`;
  - `EndpointError(description, parameters?)`, `BotApiError`;
  - `__resetDb()` — новая in-memory БД из `dev/schema.sql`, чистит `api.__calls` (для тестов);
  - `__openDb(file)` — открывает файл. Если таблиц нет, создаёт их из `schema.sql`; существующие данные не трогает (для dev-сервера);
  - `sdk/db`: `table, text, integer` (минимум для импорта `schema.js`), `table()` возвращает `{ name, columns: string[] }`.
- Таблицы:
  - `users(tg_id INTEGER PK, first_name TEXT NOT NULL, username TEXT, bot_started INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`;
  - `results(tg_id INTEGER PK, look_id TEXT NOT NULL, spins INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)`;
  - `promos(code TEXT PK, tg_id INTEGER NOT NULL UNIQUE, look_id TEXT NOT NULL, created_at INTEGER NOT NULL, used_at INTEGER)`;
  - время в unix-секундах.

- [ ] **Step 1:** В scratch-папке выполнить `npm create @tgcloud/bot scaffold`. Скопировать `AGENTS.md`, `docs/tgcloud-sdk.md`, структуру `tgcloud/`, не затирая `tgcloud/lib/*`. Если не получится, скачать документацию с https://core.telegram.org/bots/serverless.md.
- [ ] **Step 2:** Записать в `docs/sdk-notes.md` точные сигнатуры: `db.get/all/run`, `sql`, `api.<method>`, `EndpointError`, `Telegram.WebApp.Serverless.call`. Если сигнатуры расходятся с этим планом, верна документация, а адаптер правится только в шиме и в `serverStore`.
- [ ] **Step 3:** `tgcloud.jsonc`: `{"$schema":"./node_modules/@tgcloud/cli/schema/tgcloud.json","static":{"source":"dist","spa":true}}`.
- [ ] **Step 4:** Тест `test/schema.test.ts`: колонки каждой таблицы в `tgcloud/schema.js` совпадают с `PRAGMA table_info` из `dev/schema.sql`; `__openDb` на существующем файле не теряет строки.
- [ ] **Step 5:** Запустить тест, FAIL → реализовать → PASS.
- [ ] **Step 6:** Сделать коммит `feat: tgcloud scaffold, db schema and sdk shim`.

### Task 9: Репозиторий данных

**Files:**
- Create: `tgcloud/lib/config.js`, `tgcloud/lib/repo.js`, `test/repo.test.ts`

**Interfaces:**
- `config.js`: `KRIS_USERNAME = 'kristina_shklianik'`, `ADMIN_USERNAMES = ['kristina_shklianik', 'vlad_shklianik']`, `MINI_APP_URL = ''`.
- `repo.js` (единственное место с SQL, всё async):
  - `upsertUser({id, first_name, username}, {botStarted?})`, `getUser(tgId)`;
  - `findAdmins()` → пользователи из `ADMIN_USERNAMES` (без учёта регистра) с `bot_started = 1`;
  - `saveResult(tgId, lookId)` → upsert, `spins + 1`; `getResult(tgId)`;
  - `getPromoByUser(tgId)`, `getPromoByCode(code)` (без учёта регистра);
  - `createPromo(tgId, lookId, rand?)` → `code`: сначала `codeFor(tgId)`, при коллизии `generateCode(rand)` до 5 попыток, иначе Error;
  - `importPromo(tgId, code, lookId, createdAt)` — для переноса из фазы 1. Если код занят другим юзером, генерирует новый;
  - `markPromoUsed(code)` → `'ok' | 'already' | 'missing'`;
  - `stats()` → `{users, players, promos, used}`.

- [ ] **Step 1:** Тесты (`beforeEach(__resetDb)`):
  - повторный `saveResult` → `spins === 2` и последний `look_id`;
  - `createPromo` даёт `codeFor(tgId)` (Review Focus 6);
  - `createPromo` дважды для одного юзера → Error;
  - коллизия `codeFor` → другой код;
  - `getPromoByCode('kris-aaaa')` находит `KRIS-AAAA`;
  - `markPromoUsed`: `'ok'` → `'already'`, для несуществующего кода `'missing'`;
  - `findAdmins` не возвращает Крис, пока `bot_started = 0`.
- [ ] **Step 2:** Запустить тесты, FAIL → реализовать → PASS.
- [ ] **Step 3:** Сделать коммит `feat: data repo`.

### Task 10: Эндпоинты и уведомление админам

**Files:**
- Create: `tgcloud/endpoints/getMe.js`, `saveResult.js`, `revealDiscount.js`, `importLocal.js`, `tgcloud/lib/notify.js`, `test/endpoints.test.ts`

**Interfaces:**
- Все эндпоинты: `export default async function (input, ctx)`, пользователь — `ctx.initData.user`, каждый сначала вызывает `upsertUser`. Ответы совпадают с контрактом `Store` из Task 3.
- `saveResult({ lookId })`: неизвестный id → `EndpointError('UNKNOWN_LOOK')`.
- `revealDiscount({})`:
  - без результата → `NO_RESULT`;
  - если промо есть, вернуть его;
  - `!isPromoActive(now)` → `PROMO_ENDED`;
  - иначе `createPromo` + `notifyAdmins`.
- `importLocal({ result, promo })` — идемпотентный перенос из CloudStorage. Если на сервере данных нет, сохраняет. Уведомление не шлёт. Возвращает то же, что `getMe`.
- `notify.js`: `notifyAdmins(text)` — `api.sendMessage({chat_id, text})` каждому из `findAdmins()`, без `parse_mode`; ошибки идут в `console.error`, наружу не бросаются.
- Текст: `🎁 {displayName} открыл(а) подарок\nОбраз: «{name}»\nКод: {code}`.

- [ ] **Step 1:** Тесты:
  - контракт как в `localStore.test.ts` (тот же набор кейсов);
  - (Review Focus 4) reveal → saveResult → reveal: код тот же, `sendMessage` вызван по разу на админа;
  - (Review Focus 5 фазы 2) `api.__fail.sendMessage = true` → reveal всё равно возвращает код;
  - (Review Focus 1) у юзера без username уведомление содержит `first_name`;
  - `importLocal` дважды не дублирует данные; код из фазы 1 сохраняется.
- [ ] **Step 2:** Запустить тесты, FAIL → реализовать → PASS.
- [ ] **Step 3:** Сделать коммит `feat: endpoints and admin notify`.

### Task 11: Бот — handlers/message.js

**Files:**
- Create: `tgcloud/handlers/message.js`, `tgcloud/lib/admin.js`, `test/bot.test.ts`

**Interfaces:**
- `admin.js`: `isAdmin(from)` — `from.username` в `ADMIN_USERNAMES` без учёта регистра.
- Тексты (дословно):
  - `/start` (в т.ч. `/start <param>`): `upsertUser(from, {botStarted:true})`. Ответ «Привет! Я бот стилиста Крис. Здесь моя страница, услуги и новогодняя рулетка образа ✨», кнопка `{text:'Открыть', web_app:{url: MINI_APP_URL}}`. Если `MINI_APP_URL` пуст, кнопки нет;
  - `/check КОД` (админ):
    ```
    Код KRIS-XXXX
    Владелец: {displayName}
    Образ: «{name по promos.look_id}»
    Создан: {ДД.ММ.ГГГГ}
    Статус: не использован | использован {ДД.ММ.ГГГГ} | срок истёк
    ```
    Если кода нет: «Такого кода нет»;
  - `/use КОД` (админ): «Готово, код отмечен использованным», «Этот код уже использован {дата}» или «Такого кода нет»;
  - `/stats` (админ): «Пользователей: N\nКрутили рулетку: N\nОткрыли подарок: N\nИспользовали скидку: N»;
  - всё остальное, а также админ-команды от не-админа: «Это бот-витрина. Написать Крис напрямую: @kristina_shklianik».
- Даты форматировать по Минску.

- [ ] **Step 1:** Тесты:
  - `/start` ставит `bot_started = 1`, шлёт `web_app` (мок `config`);
  - `/check` от не-админа → фоллбэк;
  - `/check kris-aaaa` от `kristina_shklianik` и от `vlad_shklianik` находит код;
  - `/use` дважды → второй ответ содержит «уже использован»;
  - `/stats` считает правильно.
- [ ] **Step 2:** Запустить тесты, FAIL → реализовать → PASS.
- [ ] **Step 3:** Сделать коммит `feat: bot start and admin commands`.

### Task 12: Переключение фронта на Serverless и локальный dev API

**Files:**
- Create: `src/data/serverStore.ts`, `dev/vite-tgcloud.ts`, `test/serverStore.test.ts`, `test/devServer.test.ts`
- Modify: `src/data/index.ts`, `src/tg/devMock.ts` (`Serverless.call` → `POST /__dev/api/<name>` с телом `{input, user}`), `vite.config.ts` (плагин только в `serve`)

**Interfaces:**
- `serverStore.ts`: `callEndpoint<T>(name, input?)` — обёртка над `Serverless.call(name, input, cb)`. Ошибка `ENDPOINT_ERROR` превращается в `StoreError(message)`. Реализует `Store`.
- `getStore()`: если есть `Telegram.WebApp.Serverless`, вернуть `serverStore`, иначе `localStore`.
- Миграция: при первом запуске с `serverStore` прочитать CloudStorage `result`/`promo`. Если там что-то есть и ключа `migrated` нет, вызвать `importLocal`, затем `cloudSet('migrated','1')`.
- `dev/vite-tgcloud.ts`: `handleDevCall(name, body, load)` → `{status, json}`:
  - `load` = `server.ssrLoadModule('/tgcloud/endpoints/<name>.js')`;
  - `EndpointError` → 400 `{type:'ENDPOINT_ERROR', message}`;
  - имя не `/^[A-Za-z_][A-Za-z0-9_]*$/` → 404;
  - БД через `__openDb('dev/.data/dev.sqlite')`.

- [ ] **Step 1:** Тесты:
  - `callEndpoint` резолвится результатом и реджектится `StoreError` на фейковом `Serverless.call`;
  - миграция вызывает `importLocal` один раз;
  - `handleDevCall('saveResult', …)` → 200 с name;
  - `handleDevCall('../x', …)` → 404.
- [ ] **Step 2:** Запустить тесты, FAIL → реализовать → PASS.
- [ ] **Step 3:** `npm run dev`: весь поток работает через dev API, а после перезапуска dev-сервера данные на месте.
- [ ] **Step 4:** Сделать коммит `feat: switch to serverless store with migration`.

### Task 13: Запуск на Serverless

**Files:**
- Modify: `tgcloud/lib/config.js` (`MINI_APP_URL`)

- [ ] **Step 1:** Выполнить `npm run deploy`, затем `npx tgcloud migrate`. Ожидается: три таблицы созданы со статусом safe. Скопировать адрес `https://app<id>.tgcloud.ai/`.
- [ ] **Step 2:** Записать адрес в `MINI_APP_URL` и снова выполнить `npm run deploy`. `npx tgcloud webhook` показывает in-sync.
- [ ] **Step 3:** Проверка: `npx tgcloud run endpoints/getMe '{}' --ctx '{ initData: { user: { id: 1, first_name: "Аня" } } }'` → `{result:null, promo:null}`.
- [ ] **Step 4:** В BotFather поменять URL Main Mini App и Menu Button на tgcloud. Крис и Влад нажимают `/start` в боте.
- [ ] **Step 5:** QA:
  - пользователь из фазы 1 открывает приложение → его результат и код на месте;
  - `/check` этого кода находит его;
  - новый пользователь открывает подарок → админы получают одно уведомление;
  - `/use`, `/stats`.
- [ ] **Step 6:** Отключить GitHub Pages (или оставить на нём страницу-редирект на бота). Сделать коммит `chore: production on serverless`.
