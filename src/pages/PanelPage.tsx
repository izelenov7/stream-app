export function PanelPage() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-xl font-semibold">Панель управления</h1>
        <span className="rounded-md border border-border bg-surface px-3 py-1 text-sm text-muted">
          Twitch не подключён
        </span>
      </header>
    </main>
  )
}
