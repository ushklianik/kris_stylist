# Статистика для админов — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Считать действия пользователей в GoatCounter и показывать их Крис и Владу на экране «Статистика», а ключ API хранить зашифрованным паролем.

**Architecture:** Новый модуль `src/analytics/`: отправка событий (`track.ts`), шифрование (`crypto.ts`), ключ и пароль (`statsKey.ts`), запросы к API (`statsApi.ts`) и сборка чисел для экрана (`aggregate.ts`). События вешаются на существующие кнопки и на смену экрана в `Router`. Новый экран навигации `stats` (`src/screens/Stats.tsx`) открывается кружком на главной, его видят только админы. Сервера нет: всё работает из браузера, напрямую с API GoatCounter (CORS `*`, лимит 4 запроса в секунду).

**Tech Stack:** React 19 + TS + Vite, vitest + Testing Library (jsdom), WebCrypto (PBKDF2 + AES-GCM), Node 26 для скрипта (TS запускается напрямую).

**Spec:** `docs/superpowers/specs/2026-12-07-admin-stats-design.md`

## Global Constraints

- Весь текст интерфейса по-русски. Тексты: «только для админов», «Статистика», «Нажатия Крис и Влада не считаются», «Сегодня / 7 дней / Всё время», «Подробная статистика», «Не удалось загрузить статистику», «Повторить», «Неверный пароль».
- Во внешний сервис не уходят ID, имя и ник Telegram, только имя события.
- Если `isAdmin()`, события не отправляются.
- В `import.meta.env.DEV` события не отправляются, а пишутся в `console.debug('[track]', name)`. Так выполнено правило спеки «вне Telegram не шлём, кроме отладки».
- Ошибки счётчика никогда не всплывают к пользователю и не блокируют интерфейс.
- Показываем только людей (визиты GoatCounter). Чисел «нажатий», «раз» и «прокруток» нет.
- «Сегодня» и дни считаются по Минску (UTC+3 круглый год). «7 дней» — скользящее окно: сегодня и 6 дней до него. График «По дням» всегда за эти 7 дней, самый правый столбик — сегодня.
- Шифрование: PBKDF2-SHA256, 600 000 итераций → AES-256-GCM, формат `v1.<salt>.<iv>.<ct>` (base64url). Пароль хранится в CloudStorage под ключом `stats_pass`.
- Скрипт шифрования — `scripts/encrypt-stats-key.ts`, а не `.mjs`, как в спеке: Node 26 запускает TS сам, и скрипт берёт `crypto.ts` без копии кода.
- Не больше 4 запросов в секунду к API.

## Review Focus

1. **Админ открыл приложение.** Ни одного запроса на `/count`, включая `app-open`. Тест в Task 1.
2. **GoatCounter недоступен (`fetch` падает или висит).** Приложение работает, необработанных отказов нет. Тест в Task 1.
3. **В ответе API нет пути или дня** (событие ни разу не случилось, день пустой). В карточке 0, в столбике 0, а не `NaN` и не падение. Тест в Task 4.
4. **Сохранённый пароль больше не подходит** (ключ перешифровали). Экран снова просит пароль и не застревает на ошибке. Тест в Task 3.
5. **Быстрое переключение периодов.** Цифры соответствуют последнему выбранному периоду (ответ на старый запрос не перетирает новый), при 429 запрос повторяется один раз. Тест в Task 4 (повтор при 429) и в Task 5 (гонка периодов).

---

## Что делает пользователь (до Task 4 и Task 6)

- [ ] Регистрирует сайт на goatcounter.com. Код сайта (`<code>` в `https://<code>.goatcounter.com`) отдаёт Claude, он не секретный.
- [ ] В настройках сайта выставляет часовой пояс **Europe/Minsk**: от него зависят дни в ответах API.
- [ ] Создаёт ключ API (`Имя → API`) с минимальными правами на чтение статистики.
- [ ] Запускает в сессии `! node scripts/encrypt-stats-key.ts` (появится в Task 2) и вводит ключ и пароль. Получившуюся строку `v1.…` можно прислать в чат, без пароля она бесполезна.

---

### Task 1: Отправка событий

**Files:**
- Create: `src/analytics/config.ts`, `src/analytics/track.ts`
- Test: `test/track.test.ts`

**Interfaces:**
- Produces:
  - `config.ts`: `export const GC_CODE: string` (пока `''`), `export const STATS_KEY_ENC: string` (пока `''`), `export const ALL_TIME_START: string` (`'2026-12-08'`, поменять на дату запуска), `export const gcBase = () => \`https://${GC_CODE}.goatcounter.com\``.
  - `track.ts`:
    ```ts
    export type WriteSource = 'home' | 'about' | 'services' | 'svc-revision' | 'svc-capsule' | 'svc-offline' | 'gift';
    export type EventName =
      | 'app-open' | `write/${WriteSource}` | 'about-open' | 'services-open'
      | 'svc/revision' | 'svc/capsule' | 'svc/offline'
      | 'roulette-open' | 'spin' | 'gift-open' | 'scratch-done' | 'story-share';
    export function track(name: EventName): void;
    export const trackDeps: { dev: boolean; send(url: string): Promise<unknown> }; // переопределяется в тестах
    ```

- [ ] **Step 1: Write the failing tests** в `test/track.test.ts` (Telegram ставится через `installFakeTelegram` из `test/tgFake.ts`, `trackDeps.send = vi.fn().mockResolvedValue(undefined)`, `trackDeps.dev = false`, `GC_CODE` подменяется через `vi.mock('../src/analytics/config', …)` значением `'kris'`):
  - `sends event to goatcounter`: обычный пользователь, `track('write/home')` → `send` вызван один раз; URL начинается с `https://kris.goatcounter.com/count?`, `p=write%2Fhome`, `e=1`, есть `rnd`; URL не содержит ни ID, ни ника пользователя.
  - `admins are never counted`: пользователь `vlad_shklianik` → `track('app-open')` → `send` не вызван.
  - `nothing outside Telegram`: Telegram не установлен → `send` не вызван.
  - `dev logs instead of sending`: `trackDeps.dev = true` → `send` не вызван, `console.debug` вызван с `'[track]', 'spin'`.
  - `not configured`: `GC_CODE = ''` → `send` не вызван.
  - `network failure is swallowed`: `send` отклоняется → `track` не бросает, и после `await Promise.resolve()` нет unhandled rejection (vitest сам роняет тест при необработанном отказе).

- [ ] **Step 2: Run and see them fail**
  Run: `npx vitest run test/track.test.ts`
  Expected: FAIL, модуля нет.

- [ ] **Step 3: Implement `config.ts` and `track.ts`.** По умолчанию `send(url)` — это `fetch(url, { mode: 'no-cors', keepalive: true })`, а `trackDeps.dev` берётся из `import.meta.env.DEV`. Пиксель GoatCounter принимает GET с `p`, `e`, `rnd`. Отказ ловится через `.catch(() => {})`.

- [ ] **Step 4: Run the tests**
  Run: `npx vitest run test/track.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add src/analytics test/track.test.ts && git commit -m "feat(stats): GoatCounter event sender, skips admins"`

---

### Task 2: Шифрование ключа и скрипт

**Files:**
- Create: `src/analytics/crypto.ts` (без импортов, чтобы Node запускал его напрямую), `scripts/encrypt-stats-key.ts`
- Modify: `tsconfig.json` (добавить `"scripts"` в `include`)
- Test: `test/crypto.test.ts` (первая строка: `// @vitest-environment node`, в jsdom нет полноценного `crypto.subtle`)

**Interfaces:**
- Produces:
  ```ts
  export class WrongPasswordError extends Error {}
  export function encryptSecret(plain: string, password: string): Promise<string>; // 'v1.<salt16>.<iv12>.<ct>' base64url
  export function decryptSecret(blob: string, password: string): Promise<string>; // throws WrongPasswordError
  ```

- [ ] **Step 1: Write the failing tests**
  - `round trip`: `decryptSecret(await encryptSecret('tok-123', 'четыре слова ёлка шар'), 'четыре слова ёлка шар')` → `'tok-123'`.
  - `wrong password`: та же строка, пароль `'другой'` → отклоняется с `WrongPasswordError`.
  - `random salt and iv`: два шифрования одного и того же дают разные строки, обе начинаются с `'v1.'` и состоят из 4 частей через точку.
  - `garbage blob`: `decryptSecret('мусор', 'x')` → `WrongPasswordError`.

- [ ] **Step 2: Run and see them fail**
  Run: `npx vitest run test/crypto.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `crypto.ts`.** Только `globalThis.crypto.subtle`, `TextEncoder`, `btoa`/`atob` (есть и в браузере, и в Node). Любая ошибка разбора или расшифровки → `WrongPasswordError`.

- [ ] **Step 4: Run the tests**
  Run: `npx vitest run test/crypto.test.ts`
  Expected: PASS.

- [ ] **Step 5: Implement `scripts/encrypt-stats-key.ts`.** Импортирует `../src/analytics/crypto.ts`. Через `node:readline` спрашивает «Ключ API GoatCounter:», «Пароль:», «Пароль ещё раз:» без эха (заглушить `output.write` у интерфейса). Если пароли не совпадают или пароль короче 16 символов, выходит с ошибкой. Печатает только строку `v1.…` и подсказку вставить её в `STATS_KEY_ENC` в `src/analytics/config.ts`.

- [ ] **Step 6: Check the script by hand**
  Run: `printf 'tok\nпароль-пароль-пароль\nпароль-пароль-пароль\n' | node scripts/encrypt-stats-key.ts`
  Expected: строка, начинающаяся с `v1.`, в выводе нет ни `tok`, ни пароля. После этого `npm run build` проходит.

- [ ] **Step 7: Commit**
  `git add src/analytics/crypto.ts scripts tsconfig.json test/crypto.test.ts && git commit -m "feat(stats): password-encrypted API key + encrypt script"`

---

### Task 3: Ключ и пароль в приложении

**Files:**
- Create: `src/analytics/statsKey.ts`
- Test: `test/statsKey.test.ts` (среда jsdom, нужен `cloudGet`/`cloudSet`; если в jsdom нет `crypto.subtle`, подставить `webcrypto` из `node:crypto` в `test/setup.ts`)

**Interfaces:**
- Consumes: `decryptSecret`, `WrongPasswordError` (Task 2); `STATS_KEY_ENC` (Task 1); `cloudGet`, `cloudSet` из `src/tg/telegram.ts`.
- Produces:
  ```ts
  export type KeyState = { status: 'not-configured' } | { status: 'locked' } | { status: 'ready'; token: string };
  export function loadKey(enc?: string): Promise<KeyState>;       // читает stats_pass и пробует расшифровать
  export function unlock(password: string, enc?: string): Promise<string>; // при успехе сохраняет stats_pass, иначе WrongPasswordError
  ```
  Параметр `enc` по умолчанию равен `STATS_KEY_ENC` (нужен для тестов).

- [ ] **Step 1: Write the failing tests** (blob готовится в `beforeAll` через `encryptSecret('tok', 'верный-пароль-123')`, CloudStorage — `fakeCloudStorage()`):
  - `not configured`: `loadKey('')` → `{ status: 'not-configured' }`.
  - `locked without saved password`: → `{ status: 'locked' }`.
  - `unlock saves password`: `unlock('верный-пароль-123', blob)` → `'tok'`, в CloudStorage `stats_pass` равен этому паролю, следующий `loadKey(blob)` → `{ status: 'ready', token: 'tok' }`.
  - `wrong password`: `unlock('нет', blob)` → `WrongPasswordError`, `stats_pass` не записан.
  - `stale saved password` (Review Focus 4): в CloudStorage лежит `'старый'`, `loadKey(blob)` → `{ status: 'locked' }`.

- [ ] **Step 2: Run and see them fail**
  Run: `npx vitest run test/statsKey.test.ts` → FAIL.

- [ ] **Step 3: Implement `statsKey.ts`.**

- [ ] **Step 4: Run the tests** → PASS.

- [ ] **Step 5: Commit**
  `git commit -m "feat(stats): unlock stats key with password stored in CloudStorage"`

---

### Task 4: API GoatCounter и сборка чисел

**Files:**
- Create: `src/analytics/statsApi.ts`, `src/analytics/aggregate.ts`, `test/fixtures/gc-hits.json`
- Test: `test/statsApi.test.ts`, `test/aggregate.test.ts`

**Interfaces:**
- Consumes: `gcBase`, `ALL_TIME_START` (Task 1).
- Produces:
  ```ts
  // statsApi.ts
  export type HitDay = { day: string; daily: number };                // 'YYYY-MM-DD'
  export type Hit = { path: string; count: number; stats: HitDay[] };
  export class StatsError extends Error { kind: 'auth' | 'network' }
  export function fetchHits(token: string, range: { start: string; end: string }): Promise<Hit[]>;
  export const statsApiDeps: { fetch: typeof fetch; sleep(ms: number): Promise<void> };

  // aggregate.ts
  export type Period = 'today' | 'week' | 'all';
  export type Metric = 'write' | 'about' | 'services' | 'roulette';
  export function rangeFor(period: Period, now: Date): { start: string; end: string };
  export function last7Days(now: Date): string[];                     // 7 дат, последняя — сегодня по Минску
  export type StatsView = {
    visitors: number;
    write: { total: number; home: number; services: number; gift: number; about: number };
    about: number;
    services: { total: number; revision: number; capsule: number; offline: number };
    roulette: { opened: number; spun: number; gift: number; scratched: number; shared: number };
  };
  export function buildStats(hits: Hit[]): StatsView;
  export function buildDaily(hits: Hit[], days: string[]): Record<Metric, number[]>;
  export const weekdayLabel: (day: string) => string;                 // 'пн'…'вс'
  ```

- [ ] **Step 1: Pin the API response shape.** Сверить с документацией API GoatCounter (`https://www.goatcounter.com/help/api` и описание OpenAPI, на которое она ссылается), какой JSON отдаёт `GET /api/v0/stats/hits` и с какими параметрами получить разбивку по дням и все пути. Ожидаемый вид: `{ hits: [{ path, count, event, stats: [{ day, daily }] }], more }`, параметры `start`, `end`, `daily=true`, `limit`. Если вид другой, меняется только парсинг в `fetchHits`, типы `Hit`/`HitDay` остаются. Записать `test/fixtures/gc-hits.json` в этом виде: 3 пути и 2 дня, при этом пути `story-share` нет совсем, а у одного пути нет одного из дней.

- [ ] **Step 2: Write the failing tests**
  `test/statsApi.test.ts` (`statsApiDeps.fetch` — `vi.fn`):
  - `sends bearer token and range`: URL `https://kris.goatcounter.com/api/v0/stats/hits?…start=2026-12-01…end=2026-12-07…`, заголовок `Authorization: Bearer tok`; результат совпадает с fixture, приведённой к `Hit[]`.
  - `retries once on 429` (Review Focus 5): первый ответ 429 с `X-Rate-Limit-Reset: 1`, второй 200 → `sleep` вызван с `1000`, результат получен; два 429 подряд → `StatsError` `network`.
  - `401/403 → auth`, `fetch` отклонён → `network`.
  - `follows "more"`: если в ответе `more: true`, догружает следующую страницу (параметр пагинации — из Step 1).

  `test/aggregate.test.ts`:
  - `rangeFor`: при `now = 2026-12-07T22:30:00Z` (в Минске уже 8 декабря) → today `{start:'2026-12-08', end:'2026-12-08'}`, week `{start:'2026-12-02', end:'2026-12-08'}`, all `{start: ALL_TIME_START, end:'2026-12-08'}`.
  - `last7Days` для того же `now` → `['2026-12-02', …, '2026-12-08']`; `weekdayLabel('2026-12-07')` → `'пн'`.
  - `buildStats`: `write.services` = `write/services` + `write/svc-revision` + `write/svc-capsule` + `write/svc-offline`; `write.total` — сумма всех `write/*`; `visitors` = `app-open`; `roulette.spun` = `spin`.
  - `missing paths are zero` (Review Focus 3): `buildStats([])` → все числа `0`; `roulette.shared` из fixture → `0`.
  - `buildDaily`: пропущенный день → `0`; `services` = `services-open`, `roulette` = `spin`, `write` — сумма `write/*` по дню.

- [ ] **Step 3: Run and see them fail**
  Run: `npx vitest run test/statsApi.test.ts test/aggregate.test.ts` → FAIL.

- [ ] **Step 4: Implement `statsApi.ts` and `aggregate.ts`.** Дата по Минску — `new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10)`. Запросы `fetchHits` идут строго по очереди, общая очередь на модуль, между запросами не меньше 250 мс.

- [ ] **Step 5: Run the tests** → PASS.

- [ ] **Step 6: Commit**
  `git commit -m "feat(stats): GoatCounter stats client and screen aggregation"`

---

### Task 5: Экран «Статистика» и кружок на главной

**Files:**
- Create: `src/screens/Stats.tsx`
- Modify: `src/nav.tsx` (`Screen` + `'stats'`), `src/App.tsx` (`SCREENS.stats = Stats`), `src/screens/Home.tsx` (кружок для админа), `src/tg/telegram.ts` (`openLink?(url: string): void` в `WebApp` + `export function openExternal(url: string): void`), `src/theme.css`
- Test: `test/stats.test.tsx`

**Interfaces:**
- Consumes: `loadKey`, `unlock`, `WrongPasswordError` (Tasks 2–3); `fetchHits`, `StatsError` (Task 4); `rangeFor`, `last7Days`, `buildStats`, `buildDaily`, `weekdayLabel`, `Period`, `Metric` (Task 4); `gcBase` (Task 1).
- Produces: экран `stats` в навигации.

Вёрстка по `design/AdminStats.dc.html` и `design/MainAdmin.dc.html` с изменениями из спеки: только «N человек», в «Рулетке» — «Крутили: N человек», без подписи «Цифры на макете для примера». Состояния экрана:
- `not-configured`: «Статистика ещё не настроена».
- `locked`: поле «Пароль» (type=password) и кнопка «Открыть»; при неверном пароле — «Неверный пароль».
- загрузка: «—» вместо чисел.
- ошибка: «Не удалось загрузить статистику» + «Повторить»; ошибка `auth` возвращает в `locked`.
- данные.

На каждый выбранный период один `fetchHits` (за период) плюс один за `last7Days` (для графика, кэш на время жизни экрана). По умолчанию период «7 дней», и тогда запрос один на обе цели. Ссылка «Подробная статистика» → `openExternal(gcBase())`.

- [ ] **Step 1: Write the failing tests** (`vi.mock('../src/analytics/statsKey')` и `vi.mock('../src/analytics/statsApi')`, рендер через `App` с админом в `installFakeTelegram`):
  - `admin sees the stats circle, others do not`: у `anya` на главной нет кнопки `aria-label="Статистика"`, у `kristina_shklianik` есть, клик открывает экран с заголовком «Статистика».
  - `asks for password when locked`: `loadKey` → `locked`; ввести пароль, «Открыть», `unlock` отклоняется `WrongPasswordError` → видно «Неверный пароль»; при успехе показываются числа.
  - `shows people counts from API`: `loadKey` → `ready`, `fetchHits` → fixture; видны «Заходили в приложение» и число из fixture; нет текстов «нажатия», «прокруток», «раз»; есть «Крутили».
  - `error and retry`: первый `fetchHits` отклоняется `StatsError('network')` → «Не удалось загрузить статистику»; «Повторить» → числа.
  - `latest period wins` (Review Focus 5): запрос «Сегодня» висит (ручной промис), клик «Всё время» отвечает сразу, потом «Сегодня» разрешается → на экране числа «Всё время».

- [ ] **Step 2: Run and see them fail**
  Run: `npx vitest run test/stats.test.tsx` → FAIL.

- [ ] **Step 3: Implement** экран, кружок, навигацию и `openExternal` (`wa.openLink(url)`, вне Telegram — `window.open`).

- [ ] **Step 4: Run the full suite**
  Run: `npm test && npm run build`
  Expected: всё зелёное, сборка проходит.

- [ ] **Step 5: Check it by eye.** `npm run dev`, открыть `/?admin`: кружок на главной, экран «Статистика ещё не настроена». Вёрстку с числами сверить со скриншотом из теста `shows people counts from API` (playwright или временный `console.log` не нужен — достаточно прогнать dev с временным `STATS_KEY_ENC` из Task 2 Step 6 и увидеть форму пароля). Сравнить с `AdminStats.dc.html`, временные правки в `config.ts` не коммитить.

- [ ] **Step 6: Commit**
  `git commit -m "feat(stats): admin stats screen behind password"`

---

### Task 6: Вешаем события на приложение

**Files:**
- Modify: `src/components/ui.tsx` (`Cta`/`WriteKris` шлют `write/<screen>`), `src/screens/Gift.tsx` (`WriteKrisDark` → `write/gift`; `onRevealed` → `scratch-done`), `src/screens/Result.tsx` (кнопка «В сторис» → `story-share`), `src/roulette/useRoulette.tsx` (`spin()` → `spin`, только когда спин реально начался, после проверки `busy`), `src/App.tsx` (`app-open` один раз при старте; в `Router` при смене экрана — `screenEvent(screen)`)
- Create: `src/analytics/screenEvent.ts`
- Test: `test/trackWiring.test.tsx`

**Interfaces:**
- Consumes: `track`, `EventName`, `WriteSource` (Task 1); `Screen` (`src/nav.tsx`).
- Produces: `export function screenEvent(s: Screen): EventName | null` — `about→about-open`, `services→services-open`, `svc-revision→svc/revision`, `svc-capsule→svc/capsule`, `svc-offline→svc/offline`, `roulette→roulette-open`, `gift→gift-open`, остальные → `null`. Источник для `write/*`: текущий `screen` из `useNav()`, если он входит в `WriteSource`, иначе `home`.

- [ ] **Step 1: Write the failing tests** (`vi.mock('../src/analytics/track')`, обычный пользователь):
  - `screenEvent` по таблице выше; `screenEvent('home')` и `screenEvent('stats')` → `null`.
  - `app-open once`: рендер `App` → `track` вызван с `'app-open'` ровно один раз (в `StrictMode` тоже; защита — флаг на уровне модуля).
  - `write from home`: клик «Написать Крис» на главной → `track('write/home')`, и `openTelegramLink` тоже вызван.
  - `write from service`: перейти в «Мои услуги» → «Капсульный гардероб» → «Записаться» → `track('write/svc-capsule')`; по пути были `services-open` и `svc/capsule`.
  - `deep link counts roulette`: `start_param: 'roulette'` → `track('roulette-open')`.

- [ ] **Step 2: Run and see them fail**
  Run: `npx vitest run test/trackWiring.test.tsx` → FAIL.

- [ ] **Step 3: Implement** проводку по списку файлов.

- [ ] **Step 4: Run the full suite**
  Run: `npm test && npm run build` → всё зелёное.

- [ ] **Step 5: Commit**
  `git commit -m "feat(stats): track app events"`

---

### Task 7: Включение и проверка на телефоне

Нужно, чтобы пользователь уже выполнил раздел «Что делает пользователь».

- [ ] **Step 1:** Вписать в `src/analytics/config.ts` код сайта `GC_CODE`, строку `STATS_KEY_ENC` от пользователя и `ALL_TIME_START` (дата выкладки).
- [ ] **Step 2:** `npm test && npm run build` → зелёное.
- [ ] **Step 3:** Commit `chore(stats): enable GoatCounter`. Пушить в `main` (выкладка на Pages) — только после «да» пользователя.
- [ ] **Step 4: Проверка с пользователем:**
  - с не-админского аккаунта открыть приложение, «Написать Крис», рулетку, «Подарок» → через минуту события видны в панели GoatCounter;
  - с аккаунта админа то же самое → новых событий нет;
  - кружок → пароль → цифры совпадают с панелью GoatCounter; повторный вход пароль не спрашивает;
  - «Подробная статистика» открывает панель в браузере.
- [ ] **Step 5:** Поправить макет `design/AdminStats.dc.html` под «только люди» (по желанию пользователя).
