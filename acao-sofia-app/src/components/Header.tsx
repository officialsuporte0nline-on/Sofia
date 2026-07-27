export function Header() {
  const scrollToGrid = () => {
    document.getElementById("escolher-numero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-page items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path
              d="M14 23s-8.5-5.2-11-10.4C1.3 8.6 3.4 5 7.2 5c2.2 0 3.9 1.2 4.8 2.9C12.9 6.2 14.6 5 16.8 5c3.8 0 5.9 3.6 4.2 7.6C18.5 17.8 14 23 14 23Z"
              fill="url(#heartGrad)"
            />
            <defs>
              <linearGradient id="heartGrad" x1="1" y1="5" x2="21" y2="23" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ff8a1f" />
                <stop offset="0.52" stopColor="#e93f8f" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-sm font-bold text-text-primary sm:text-base">
            Ação Solidária
          </span>
        </div>

        <button
          type="button"
          onClick={scrollToGrid}
          className="rounded-full cta-gradient px-4 py-2 text-sm font-semibold text-text-light shadow-sm transition-transform hover:scale-[1.03] active:scale-95 sm:px-5"
        >
          Escolher número
        </button>
      </div>
    </header>
  );
}
