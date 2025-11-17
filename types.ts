export interface Phase {
  titulo: string;
  explicacao: string;
  audioBase64?: string;
}

export interface DailyPrayers {
  oracaoInicio: string;
  oracaoFim: string;
  oracaoInicioAudioBase64?: string;
  oracaoFimAudioBase64?: string;
}

export interface UpliftingSong {
  title: string;
  artist: string;
  youtubeSearchUrl: string;
}

export interface AppData {
  reflexaoInicial: {
    texto: string;
    audioBase64?: string;
  };
  fases: Phase[];
  acoes: string[];
  oracoes: DailyPrayers;
  affirmations: string[];
  playlist: UpliftingSong[];
}

export interface ActionPhoto {
  id: string;
  date: string;
  dataUrl: string;
  actionText: string;
}

// FIX: Added missing JournalEntry interface for the journal component.
export interface JournalEntry {
  id: string;
  date: string;
  content: string;
}

export interface SadSong {
  title: string;
  artist: string;
  youtubeSearchUrl: string;
}

export interface Quote {
  content: string;
  author: string;
}

export interface GratitudeNote {
  id: string;
  date: string;
  content: string;
}

// FIX: Added missing Track interface for the MusicPlayer component.
export interface Track {
  title: string;
  artist: string;
  src: string;
}
