# PROJECT.md — долговременная память агента

Файл читается перед каждым значимым действием и обновляется при критичных изменениях. Не удалять и не перемещать.

## Суть продукта

Интерактив для Twitch-стрима: зритель за баллы канала выбирает заранее созданную награду, а приложение выводит на стрим заранее добавленный звук или видео.

- Репозиторий: `https://github.com/izelenov7/stream-app`, ветка `master`.
- Хостинг: GitHub Pages, `https://izelenov7.github.io/stream-app/`. Только статика, бэкенда нет.
- Рабочая папка: `E:\Code\stream_app`.
- Платформа: Twitch (другие платформы вне скоупа).

## Зафиксированные решения (согласованы 2026-12-28)

- Показ на стриме: панель настроек в браузере + отдельный прозрачный оверлей как Browser Source в OBS. Переключение — query-параметр `?view=panel|overlay`, без react-router.
- Медиа: файлы коммитятся в репозиторий (`public/media/`) + манифест `public/media/media.json`. Не IndexedDB и не внешние ссылки.
- Доступ: только собственный канал пользователя. Refresh-token в localStorage считается допустимым.
- Триггеры: только награды за баллы канала (`channel.channel_points_custom_reward_redemption.add`). Подписки, фоллоу, рейды, биты, команды чата, авто-награды Twitch — вне скоупа; расширение выносится отдельной развилкой.
- Авторизация: PKCE публичного клиента без client_secret, с автопродлением по refresh-token.
- Награды создаются вручную на Twitch; приложение подтягивает их список по API и сопоставляет по ID награды.

Принято по умолчанию без возражений: интерфейс на русском; последовательная очередь (один элемент одновременно); у каждого медиа своя громкость и опциональный лимит длительности; кулдаун на награду; кнопка «Тест»; проверочные медиа только с лицензией, разрешающей коммерческое использование.

## Проверенные факты Twitch API (2026-12-28)

- `id.twitch.tv/oauth2/token` отдаёт `Access-Control-Allow-Origin: *` на POST и на preflight OPTIONS — обмен кода и refresh выполняются прямо со страницы GitHub Pages. Проверено живым запросом curl.
- EventSub WebSocket `wss://eventsub.wss.twitch.tv/ws` работает из браузера: нужны только Client ID и user access token, app secret не требуется. App access token для WS не подходит.
- Правила соединения: клиент только принимает сообщения (исходящее сообщение кроме Pong — закрытие 4001); после `session_welcome` есть 10 секунд на первую подписку (иначе 4003); `keepalive_timeout_seconds` от 10 до 600, по умолчанию 10; при `session_reconnect` даётся 30 секунд на переход на новый URL (иначе 4004); пропущенные события не воспроизводятся — нужен авто-reconnect с переподпиской.
- Лимиты: 3 одновременных соединения с подписками, 300 подписок на соединение, суммарная стоимость подписок не выше 10.
- `channel.channel_points_custom_reward_redemption.add`: scope `channel:read:redemptions` или `channel:manage:redemptions`, стоимость 0, версия 1.
- User access token живёт около 4 часов; PKCE публичного клиента возвращает refresh_token; implicit grant не даёт refresh и для новых приложений не рекомендуется.
- Legacy PubSub (`community-points-channel-v1`) выводится из эксплуатации — не использовать.

Открытый риск: документация не утверждает, требуется ли одобрение приложения Twitch для scope `channel:read:redemptions`. Проверяется фактом на шаге 3; при 403 подаётся заявка в dev-консоли, архитектура не меняется.

## Стек

Vite 8 + React 19 + TypeScript 6, Zustand (persist в localStorage), Tailwind CSS v4 + lucide-react, Vitest 5 + Testing Library, ESLint 10 + Prettier. Twitch-интеграция — собственные тонкие модули (Helix через fetch, EventSub через нативный WebSocket), без @twurple. Плеер — элементы `<audio>`/`<video>` с менеджером очереди, не Web Audio.

Установленные версии зафиксированы в `package.json`.

## Архитектура

Одно приложение, два режима:

- `?view=panel` — панель: подключение Twitch, список наград канала, маппинг «награда → медиа», громкость и лимит длительности, кулдауны, очередь, кнопка «Тест», генератор ссылки для OBS.
- `?view=overlay` — оверлей: прозрачная страница для OBS Browser Source, сама держит EventSub-соединение и проигрывает медиа; конфигурация передаётся в URL-хэше, медиа берётся по ссылкам из репозитория.

Причина разделения: OBS Browser Source — это отдельный CEF-профиль, его localStorage/IndexedDB не разделяется с Chrome, поэтому оверлей должен быть самодостаточным.

Режим записывается в `data-view` на `<html>` (`src/view.ts`), для оверлея фон принудительно прозрачный.

## Структура репозитория

- `index.html` — точка входа.
- `vite.config.ts` — `base: '/stream-app/'`, порт 5173 (strictPort), конфиг Vitest (jsdom, `src/test/setup.ts`).
- `src/main.tsx` — определяет view, выставляет `data-view`, монтирует `App`.
- `src/App.tsx` — выбор страницы по view.
- `src/pages/PanelPage.tsx`, `src/pages/OverlayPage.tsx` — экраны.
- `src/view.ts` — разбор `?view=` и применение режима к документу.
- `public/media/media.json` — манифест медиа, формат: `{ "version": 1, "items": [] }`.
- `.github/workflows/deploy.yml` — lint, typecheck, test, build, публикация на GitHub Pages.

## Команды (PowerShell 5.1)

`npm` в PowerShell резолвится в `npm.ps1` и падает, поэтому везде используется `npm.cmd`.

```powershell
npm.cmd install          # установка зависимостей
npm.cmd run dev          # dev-сервер: http://localhost:5173/stream-app/
npm.cmd run lint         # ESLint
npm.cmd run typecheck    # tsc -b (Vitest типы не проверяет, запуск обязателен)
npm.cmd run test         # Vitest, один прогон
npm.cmd run build        # прод-сборка в dist/
npm.cmd run preview      # предпросмотр собранной версии
npm.cmd run format       # Prettier --write
```

Проверки перед коммитом: `lint`, `typecheck`, `test`, `build` — все четыре должны быть зелёными. После этого коммит и пуш в `origin` делаются без дополнительного вопроса.

## Требуется от пользователя

- В настройках репозитория: Settings → Pages → Build and deployment → Source = GitHub Actions. — выполнено 2026-12-28.
- В Settings → Environments → `github-pages` → Deployment branches разрешена ветка `master`. Без этого job `deploy` падает с «Branch "master" is not allowed to deploy to github-pages due to environment protection rules», хотя job `build` проходит целиком. — выполнено 2026-12-28.
- К шагу 3: Client ID приложения с `dev.twitch.tv`. OAuth redirect URI: `https://izelenov7.github.io/stream-app/` и `http://localhost:5173/stream-app/`. Client secret не нужен и в репозиторий не попадает.

## План этапов

1. Анализ задачи, подбор стека, согласование развилок. — выполнен 2026-12-28.
2. Каркас: Vite + React + TS, Tailwind, ESLint, Prettier, Vitest, `.gitattributes`, CI/деплой, два режима-заглушки, PROJECT.md, README. — выполнен 2026-12-28, публикация проверена: `https://izelenov7.github.io/stream-app/`, JS, CSS и `media/media.json` отвечают 200.
3. Спайк Twitch: PKCE-авторизация, Helix (users, custom rewards), EventSub WS с reconnect и переподпиской, тестовый режим без стрима.
4. Панель: библиотека медиа по манифесту, маппинг наград, очередь, громкость, кулдауны, «Тест».
5. Оверлей: прозрачный плеер, генератор ссылки для OBS, синхронизация конфига через URL-хэш.
6. Анти-спам и сервисные функции: экспорт/импорт конфига, горячие клавиши.
7. Публикация на GitHub Pages и инструкция по добавлению в OBS.

Каждый этап начинается только после явного одобрения пользователя.

## Правила работы

- Все команды — в форме PowerShell, не bash. В `package.json` скрипты атомарные, без `&&`.
- Литеральный контент из ТЗ воспроизводится дословно, включая не-ASCII глифы; после записи фрагменты перечитываются (инструменты записи могут подставлять посторонние символы).
- Интерфейс и тексты — на русском.
- Иконки — из lucide-react, рукописные SVG-пути не используются.
- В тёмной теме hover и selected задаются явным контрастом, а не тенью.
- Пояснительный текст в UI не добавляется — только относящийся к действию.
- Медиа-файлы только с лицензией, допускающей коммерческое использование.
- `.gitattributes` с `eol=lf` обязателен: git на этой машине иначе переписывает LF в CRLF.
