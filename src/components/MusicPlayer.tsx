import { useState, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music2, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { usePlayer } from '@/contexts/PlayerContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';

interface Lyrics {
  original: string;
  translated?: string;
  language?: string;
}

export const MusicPlayer = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playNext,
    playPrevious,
    seekTo
  } = usePlayer();
  const { language, t } = useLanguage();
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyrics, setLyrics] = useState<Lyrics | null>(null);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

  // Reset lyrics when song changes
  useEffect(() => {
    setShowLyrics(false);
    setLyrics(null);
  }, [currentSong?.id]);

  // Fetch lyrics from multiple sources IN PARALLEL with fallback
  const fetchLyrics = async (songTitle: string, artistName: string): Promise<string | null> => {
    const cleanTitle = songTitle.replace('.mp3', '').replace(/_/g, ' ').trim();
    const cleanArtist = artistName.trim();

    // Create all API calls in parallel
    const lyricsPromises = [
      // LRCLIB API
      fetch(`https://lrclib.net/api/get?artist_name=${encodeURIComponent(cleanArtist)}&track_name=${encodeURIComponent(cleanTitle)}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.plainLyrics || data?.syncedLyrics) {
            console.log('✅ Lyrics found on LRCLIB');
            return data.plainLyrics || data.syncedLyrics.replace(/\[\d{2}:\d{2}\.\d{2}\]/g, '').trim();
          }
          return null;
        })
        .catch(() => null),

      // Lyrics.ovh API
      fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.lyrics) {
            console.log('✅ Lyrics found on Lyrics.ovh');
            return data.lyrics;
          }
          return null;
        })
        .catch(() => null),

      // LRCLIB search (title only)
      fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(cleanTitle)}`)
        .then(res => res.ok ? res.json() : null)
        .then(results => {
          if (results && results.length > 0) {
            const firstResult = results[0];
            if (firstResult.plainLyrics || firstResult.syncedLyrics) {
              console.log('✅ Lyrics found on LRCLIB (search)');
              return firstResult.plainLyrics || firstResult.syncedLyrics.replace(/\[\d{2}:\d{2}\.\d{2}\]/g, '').trim();
            }
          }
          return null;
        })
        .catch(() => null),

      // Genius API scraping fallback
      fetch(`https://some-random-api.com/lyrics?title=${encodeURIComponent(cleanTitle)}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.lyrics) {
            console.log('✅ Lyrics found on Some Random API');
            return data.lyrics;
          }
          return null;
        })
        .catch(() => null)
    ];

    try {
      // Wait for the first successful result
      const results = await Promise.all(lyricsPromises);
      
      // Return the first non-null result
      for (const result of results) {
        if (result) {
          return result;
        }
      }

      console.log('❌ No lyrics found from any source');
      return null;
    } catch (error) {
      console.error('Error fetching lyrics:', error);
      return null;
    }
  };

  // Translate lyrics using MULTIPLE APIs in parallel with fallback
  const translateLyrics = async (text: string, targetLang: string = 'te'): Promise<string | null> => {
    // Split into smaller chunks for better translation
    const maxChunkSize = 500;
    const chunks: string[] = [];
    const lines = text.split('\n');
    let currentChunk = '';

    for (const line of lines) {
      if ((currentChunk + line).length > maxChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        currentChunk = line + '\n';
      } else {
        currentChunk += line + '\n';
      }
    }
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }

    // Try multiple translation APIs in parallel
    const translationPromises = chunks.map(async (chunk) => {
      // Try LibreTranslate first
      try {
        const response = await fetch('https://libretranslate.com/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: chunk,
            source: 'en',
            target: targetLang,
            format: 'text'
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.translatedText) {
            return data.translatedText;
          }
        }
      } catch (error) {
        console.log('LibreTranslate failed for chunk');
      }

      // Fallback to MyMemory API
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=en|${targetLang}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.responseData?.translatedText) {
          return data.responseData.translatedText;
        }
      } catch (error) {
        console.log('MyMemory failed for chunk');
      }

      // Fallback to Lingva Translate (Google Translate alternative)
      try {
        const url = `https://lingva.ml/api/v1/en/${targetLang}/${encodeURIComponent(chunk)}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.translation) {
          return data.translation;
        }
      } catch (error) {
        console.log('Lingva failed for chunk');
      }

      // If all fail, return original chunk
      return chunk;
    });

    try {
      const translatedChunks = await Promise.all(translationPromises);
      return translatedChunks.join('\n\n');
    } catch (error) {
      console.error('Translation failed:', error);
      return null;
    }
  };

  // Try to scrape Telugu lyrics directly
  const fetchTeluguLyrics = async (songTitle: string, artistName: string): Promise<string | null> => {
    const cleanTitle = songTitle.replace('.mp3', '').replace(/_/g, ' ').trim();
    const cleanArtist = artistName.trim();

    try {
      // Try SangeetLyrics API for Telugu/Hindi songs
      const response = await fetch(`https://sangeetlyrics.p.rapidapi.com/lyrics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          song: cleanTitle,
          artist: cleanArtist,
          language: 'telugu'
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.lyrics) {
          console.log('✅ Telugu lyrics found!');
          return data.lyrics;
        }
      }
    } catch (error) {
      console.log('❌ Telugu lyrics scraping failed');
    }

    return null;
  };

  const handleFetchLyrics = async () => {
    if (!currentSong) return;

    setIsLoadingLyrics(true);
    toast.info('🔍 Searching for lyrics...', {
      description: 'Fetching and translating...'
    });

    try {
      // Fetch English lyrics first
      const englishLyrics = await fetchLyrics(currentSong.title, currentSong.artist);
      
      if (englishLyrics) {
        // Show English lyrics immediately
        setLyrics({
          original: englishLyrics,
          language: 'en'
        });
        setShowLyrics(true);
        
        // Start translation in background
        toast.info('🌐 Translating to Telugu...');
        
        // Try to get Telugu lyrics directly, or translate
        const [teluguDirect, teluguTranslated] = await Promise.all([
          fetchTeluguLyrics(currentSong.title, currentSong.artist),
          translateLyrics(englishLyrics, 'te')
        ]);

        const teluguLyrics = teluguDirect || teluguTranslated;

        if (teluguLyrics) {
          setLyrics({
            original: englishLyrics,
            translated: teluguLyrics,
            language: 'en'
          });
          toast.success('✅ Lyrics loaded with Telugu translation!');
        } else {
          toast.success('✅ English lyrics found!', {
            description: 'Telugu translation unavailable'
          });
        }
      } else {
        toast.error('❌ Lyrics not found', {
          description: 'Try another song'
        });
      }
    } catch (error) {
      console.error('Error fetching lyrics:', error);
      toast.error('Failed to fetch lyrics');
    } finally {
      setIsLoadingLyrics(false);
    }
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (value: number[]) => {
    if (seekTo) {
      seekTo(value[0]);
    }
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentSong) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 p-4 z-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center gap-3 text-muted-foreground">
            <Music2 className="h-5 w-5" />
            <p className="text-sm">{t.selectSongs || 'Select a song to start playing'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Lyrics Panel - Slides up from bottom - SIDE BY SIDE */}
      <div className={`
        fixed bottom-0 left-0 right-0 z-40
        transition-transform duration-500 ease-out
        ${showLyrics ? 'translate-y-[-140px]' : 'translate-y-full'}
      `}>
        <div className="max-w-6xl mx-auto px-4 pb-4">
          <div className="relative backdrop-blur-3xl bg-black/80 border border-white/30 rounded-t-3xl shadow-2xl overflow-hidden">
            {/* Animated background gradient - more subtle */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10"></div>
            
            {/* Header */}
            <div className="relative flex items-center justify-between p-4 border-b border-white/20">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                <div className="flex items-center gap-6">
                  <h4 className="text-sm font-bold text-primary">
                    Lyrics
                  </h4>
                  {lyrics?.translated && (
                    <span className="text-xs text-muted-foreground">
                      English • [translate:తెలుగు] (Telugu)
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Loading indicator */}
                {isLoadingLyrics && (
                  <div className="flex items-center gap-2 px-3 py-1.5">
                    <Loader2 className="h-3 w-3 text-primary animate-spin" />
                    <span className="text-xs text-muted-foreground">Translating...</span>
                  </div>
                )}

                {/* Close Button */}
                <button
                  onClick={() => setShowLyrics(false)}
                  className="group relative w-7 h-7 rounded-lg backdrop-blur-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105 flex items-center justify-center"
                >
                  <X className="h-4 w-4 text-foreground group-hover:text-white" />
                </button>
              </div>
            </div>

            {/* Side-by-side Lyrics Content */}
            <div className="relative p-6 max-h-[400px] overflow-y-auto custom-scrollbar">
              <div className={`grid gap-6 ${lyrics?.translated ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {/* English Lyrics - LEFT */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                    <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                    <h5 className="text-xs font-bold text-blue-400">English</h5>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
                    {lyrics?.original}
                  </p>
                </div>

                {/* Telugu Lyrics - RIGHT */}
                {lyrics?.translated && (
                  <div className="space-y-2 border-l border-white/10 pl-6">
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                      <div className="w-1 h-4 bg-purple-500 rounded-full"></div>
                      <h5 className="text-xs font-bold text-purple-400">[translate:తెలుగు] (Telugu)</h5>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                      {lyrics.translated}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Gradient fade at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none"></div>
          </div>
        </div>
      </div>

      {/* Player Controls */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/98 to-black/95 backdrop-blur-xl border-t border-white/10 z-50">
        <div className="max-w-7xl mx-auto p-4">
          <div className="flex items-center gap-6">
            {/* Album Art & Song Info */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              {/* Album Art */}
              <div className="relative w-14 h-14 rounded-lg overflow-hidden shadow-xl flex-shrink-0">
                {currentSong.albumArt ? (
                  <>
                    <img 
                      src={currentSong.albumArt} 
                      alt={currentSong.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-primary/20">
                    <Music2 className="absolute inset-0 m-auto h-6 w-6 text-white/30" />
                  </div>
                )}
                
                {/* Animated bars when playing */}
                {isPlaying && (
                  <div className="absolute bottom-2 left-2 flex gap-0.5 items-end h-3">
                    <div className="w-0.5 bg-primary rounded-full shadow-lg shadow-primary/50" 
                      style={{ height: '60%', animation: 'equalizer 0.8s ease-in-out infinite' }}></div>
                    <div className="w-0.5 bg-primary rounded-full shadow-lg shadow-primary/50" 
                      style={{ height: '100%', animation: 'equalizer 0.8s ease-in-out infinite', animationDelay: '150ms' }}></div>
                    <div className="w-0.5 bg-primary rounded-full shadow-lg shadow-primary/50" 
                      style={{ height: '80%', animation: 'equalizer 0.8s ease-in-out infinite', animationDelay: '300ms' }}></div>
                  </div>
                )}
              </div>

              {/* Song Info */}
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold truncate text-foreground hover:underline cursor-pointer">
                  {currentSong.title}
                </h3>
                <p className="text-sm text-muted-foreground truncate hover:underline cursor-pointer">
                  {currentSong.artist}
                </p>
              </div>

              {/* Lyrics Button */}
              <button
                onClick={handleFetchLyrics}
                disabled={isLoadingLyrics || showLyrics}
                className={`
                  group relative px-3 py-1.5 rounded-lg backdrop-blur-xl border transition-all duration-300
                  ${showLyrics 
                    ? 'bg-primary/20 border-primary/30' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-105'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                <div className="flex items-center gap-2">
                  {isLoadingLyrics ? (
                    <Loader2 className="h-3 w-3 text-primary animate-spin" />
                  ) : (
                    <Music2 className={`h-3 w-3 ${showLyrics ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                  )}
                  <span className={`text-xs font-semibold ${showLyrics ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`}>
                    {isLoadingLyrics ? 'Loading...' : showLyrics ? 'Lyrics' : 'Show Lyrics'}
                  </span>
                </div>
              </button>
            </div>

            {/* Center: Playback Controls */}
            <div className="flex-1 flex flex-col items-center gap-2 max-w-2xl">
              {/* Control Buttons */}
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={playPrevious}
                  className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all hover:scale-110"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>

                <Button
                  size="icon"
                  variant="default"
                  className="h-10 w-10 rounded-full bg-white hover:bg-white/90 hover:scale-110 transition-all shadow-xl"
                  onClick={togglePlay}
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 text-black" fill="currentColor" />
                  ) : (
                    <Play className="h-5 w-5 text-black ml-0.5" fill="currentColor" />
                  )}
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={playNext}
                  className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all hover:scale-110"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Progress Bar */}
              <div className="w-full flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-10 text-right tabular-nums">
                  {formatTime(currentTime)}
                </span>
                
                <div className="flex-1 group">
                  <Slider
                    value={[currentTime]}
                    max={duration || 100}
                    step={0.1}
                    onValueChange={handleSeek}
                    className="cursor-pointer"
                  />
                </div>

                <span className="text-xs text-muted-foreground w-10 tabular-nums">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Right: Progress Percentage */}
            <div className="flex-1 flex justify-end items-center">
              <div className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                {progressPercentage.toFixed(0)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes equalizer {
          0%, 100% { height: 40%; }
          50% { height: 100%; }
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </>
  );
};
