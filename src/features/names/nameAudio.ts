/**
 * Lecture de la prononciation des noms : un seul lecteur pour toute l'application,
 * pour qu'un nom en remplace un autre au lieu de se superposer.
 */
type Listener = () => void;

const listeners = new Set<Listener>();
let audio: HTMLAudioElement | null = null;
let playingId: number | null = null;

const emit = () => listeners.forEach((l) => l());

export const nameAudioUrl = (id: number) => `${import.meta.env.BASE_URL}audio/noms/${id}.mp3`;
export const fullTrackUrl = () => `${import.meta.env.BASE_URL}audio/noms/tous-les-noms.mp3`;

function player(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'none';
    const done = () => {
      playingId = null;
      emit();
    };
    audio.addEventListener('ended', done);
    audio.addEventListener('error', done);
    audio.addEventListener('pause', done);
  }
  return audio;
}

export const nameAudio = {
  get playingId() {
    return playingId;
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** Joue le nom ; le toucher de nouveau l'arrête. */
  toggle(id: number) {
    const a = player();
    if (playingId === id) {
      a.pause();
      return;
    }
    a.pause();
    a.src = nameAudioUrl(id);
    playingId = id;
    emit();
    a.play().catch(() => {
      playingId = null;
      emit();
    });
  },
  stop() {
    audio?.pause();
  },
};
