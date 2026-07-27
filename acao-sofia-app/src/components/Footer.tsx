export function Footer() {
  return (
    <footer className="mt-4 px-4 pb-28 pt-10 text-center sm:px-6 sm:pb-14">
      <div className="mx-auto flex max-w-page flex-col items-center gap-2">
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 23s-8.5-5.2-11-10.4C1.3 8.6 3.4 5 7.2 5c2.2 0 3.9 1.2 4.8 2.9C12.9 6.2 14.6 5 16.8 5c3.8 0 5.9 3.6 4.2 7.6C18.5 17.8 14 23 14 23Z"
            fill="var(--coral)"
            opacity="0.55"
          />
        </svg>
        <p className="max-w-sm text-sm text-text-secondary">
          Ação criada para ajudar Sofia Di Santi com os prejuízos causados pelo acidente.
        </p>
        <p className="text-xs text-text-secondary">
          Curitiba • Compartilhe esta ação com pessoas próximas.
        </p>
      </div>
    </footer>
  );
}
