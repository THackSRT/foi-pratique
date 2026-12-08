interface Props {
  children: string;
  className?: string;
}

/** Texte arabe : direction droite-à-gauche, police Amiri, langue déclarée. */
export function ArabicText({ children, className = '' }: Props) {
  return (
    <p className={`arabic ${className}`} lang="ar" dir="rtl">
      {children}
    </p>
  );
}
