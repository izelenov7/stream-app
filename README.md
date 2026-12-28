# Интерактив для Twitch-стрима

Зритель за баллы канала выбирает награду — приложение выводит на стрим заранее добавленный звук или видео. Работает как статический сайт на GitHub Pages, без сервера.

- Панель настроек: `https://izelenov7.github.io/stream-app/?view=panel`
- Оверлей для OBS Browser Source: `https://izelenov7.github.io/stream-app/?view=overlay`

ТЗ, принятые решения и план этапов — в [PROJECT.md](./PROJECT.md).

## Локальный запуск

Команды для Windows PowerShell 5.1:

```powershell
npm.cmd install
npm.cmd run dev
```

Приложение откроется на `http://localhost:5173/stream-app/`.

## Проверки

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
```

## Публикация

Пуш в `master` запускает `.github/workflows/deploy.yml`: проверки, сборка и деплой на GitHub Pages. В настройках репозитория нужно один раз включить Settings → Pages → Build and deployment → Source = **GitHub Actions**.
