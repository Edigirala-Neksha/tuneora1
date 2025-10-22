export type Language = 'en' | 'te';

export interface Dictionary {
  dashboard: string;
  mashupGenerator: string;
  createMashup: string;
  selectSongs: string;
  login: string;
  logout: string;
  welcome: string;
  user: string;
  play: string;
  pause: string;
  next: string;
  previous: string;
  translateLyrics: string;
  showOriginal: string;
  showTranslation: string;
  language: string;
  english: string;
  telugu: string;
  nowPlaying: string;
  selectAtLeastTwo: string;
  songsSelected: string;
  allSongs: string;
}

export const DICTIONARY: Record<Language, Dictionary> = {
  en: {
    dashboard: 'Dashboard',
    mashupGenerator: 'Mashup Generator',
    createMashup: 'Create Mashup',
    selectSongs: 'Select Songs',
    login: 'Login',
    logout: 'Logout',
    welcome: 'Welcome',
    user: 'User',
    play: 'Play',
    pause: 'Pause',
    next: 'Next',
    previous: 'Previous',
    translateLyrics: 'Translate Lyrics',
    showOriginal: 'Show Original',
    showTranslation: 'Show Translation',
    language: 'Language',
    english: 'English',
    telugu: 'Telugu',
    nowPlaying: 'Now Playing',
    selectAtLeastTwo: 'Select at least 2 songs to create a mashup',
    songsSelected: 'songs selected',
    allSongs: 'All Songs'
  },
  te: {
    dashboard: 'డాష్‌బోర్డ్',
    mashupGenerator: 'మాష్అప్ జనరేటర్',
    createMashup: 'మాష్అప్ సృష్టించండి',
    selectSongs: 'పాటలను ఎంచుకోండి',
    login: 'లాగిన్',
    logout: 'లాగ్అవుట్',
    welcome: 'స్వాగతం',
    user: 'వినియోగదారు',
    play: 'ప్లే చేయండి',
    pause: 'పాజ్ చేయండి',
    next: 'తదుపరి',
    previous: 'మునుపటి',
    translateLyrics: 'సాహిత్యాన్ని అనువదించండి',
    showOriginal: 'అసలు చూపించు',
    showTranslation: 'అనువాదం చూపించు',
    language: 'భాష',
    english: 'ఇంగ్లీష్',
    telugu: 'తెలుగు',
    nowPlaying: 'ఇప్పుడు ప్లే అవుతోంది',
    selectAtLeastTwo: 'మాష్అప్ సృష్టించడానికి కనీసం 2 పాటలను ఎంచుకోండి',
    songsSelected: 'పాటలు ఎంచుకోబడ్డాయి',
    allSongs: 'అన్ని పాటలు'
  }
};
