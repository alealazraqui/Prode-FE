export function KnockoutInitialLoader() {
  return (
    <div
      role="status"
      aria-label="Cargando eliminatorias"
      className="knockout-loader-overlay pointer-events-auto fixed inset-0 z-[60] overflow-hidden bg-black"
    >
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-8 pb-8 sm:pb-10">
        <p
          className="knockout-loader-text font-mono text-xs font-bold uppercase tracking-[0.55em] sm:text-sm"
          aria-live="polite"
        >
          CARGANDO...
        </p>

        <div className="w-full max-w-md">
          <div
            className="relative h-[14px] w-full overflow-hidden sm:h-4"
            style={{
              border: '1px solid rgba(234, 179, 8, 0.45)',
              background: 'rgba(0, 0, 0, 0.75)',
              boxShadow: '0 0 12px rgba(234, 179, 8, 0.12)',
            }}
          >
            <div
              className="knockout-loader-bar-fill absolute inset-y-0 left-0"
              style={{
                background:
                  'linear-gradient(90deg, #7c2d12 0%, #b45309 30%, #ea580c 65%, #eab308 88%, #fef08a 100%)',
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-25"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 100%)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
