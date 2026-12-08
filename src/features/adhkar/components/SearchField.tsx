interface Props {
  value: string;
  onChange: (value: string) => void;
}

/** Champ de recherche dans toutes les formules (français, translittération ou arabe). */
export function SearchField({ value, onChange }: Props) {
  return (
    <div className="search">
      <svg className="search__icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        className="search__input"
        placeholder="Chercher : sommeil, repas, voyage, angoisse…"
        aria-label="Chercher une invocation"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="search__clear" aria-label="Effacer la recherche" onClick={() => onChange('')}>
          ×
        </button>
      )}
    </div>
  );
}
