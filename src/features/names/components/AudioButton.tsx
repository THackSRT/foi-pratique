import { nameAudio } from '../nameAudio';
import { usePlayingName } from '../hooks/usePlayingName';

interface Props {
  id: number;
  name: string;
}

export function AudioButton({ id, name }: Props) {
  const playing = usePlayingName() === id;
  return (
    <button
      type="button"
      className={`names-audio ${playing ? 'is-playing' : ''}`}
      aria-label={playing ? `Arrêter la prononciation de ${name}` : `Écouter la prononciation de ${name}`}
      aria-pressed={playing}
      onClick={(e) => {
        e.stopPropagation();
        nameAudio.toggle(id);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {playing ? (
          <path d="M7 6h3v12H7zM14 6h3v12h-3z" fill="currentColor" />
        ) : (
          <path d="M8 5v14l11-7z" fill="currentColor" />
        )}
      </svg>
    </button>
  );
}
