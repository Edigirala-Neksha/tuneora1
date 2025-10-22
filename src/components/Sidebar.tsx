import { Home, Shuffle, Music, Globe, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
  currentView: 'dashboard' | 'mashup';
  onViewChange: (view: 'dashboard' | 'mashup') => void;
}

export const Sidebar = ({ currentView, onViewChange }: SidebarProps) => {
  const { language, setLanguage, t } = useLanguage();
  const { isLoggedIn, login, logout } = useAuth();

  return (
    <aside className="w-64 flex flex-col h-screen relative overflow-hidden" style={{ fontFamily: 'Times New Roman, serif' }}>
      {/* Concert Stage Background with Royal Gold */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#360c30] via-[#290924] to-[#1b0618]">
        {/* Stage lights effect with gold */}
        <div className="absolute top-1/4 left-1/2 w-32 h-32 bg-[#FFD700]/15 rounded-full blur-[80px] animate-pulse"></div>
        <div className="absolute bottom-1/3 left-1/2 w-40 h-40 bg-[#290924]/20 rounded-full blur-[90px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        {/* Vertical spotlight beams with gold */}
        <div className="absolute top-0 left-1/3 w-1 h-full bg-gradient-to-b from-[#FFD700]/20 via-[#FFD700]/5 to-transparent blur-sm"></div>
        <div className="absolute top-0 right-1/3 w-1 h-full bg-gradient-to-b from-white/10 via-white/3 to-transparent blur-sm" style={{ animationDelay: '0.5s' }}></div>
      </div>

      {/* Right border with gold glow */}
      <div className="absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#FFD700]/40 to-transparent shadow-[0_0_10px_rgba(255,215,0,0.2)]"></div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full backdrop-blur-xl">
        {/* Logo Section with enhanced gold glow */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="relative">
              <Music className="w-8 h-8 text-[#FFD700]" />
              <div className="absolute -inset-2 bg-[#FFD700]/30 blur-xl rounded-full -z-10"></div>
              <div className="absolute -inset-1 bg-[#FFD700]/40 blur-lg rounded-full -z-10 animate-pulse"></div>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#FFD700] via-white to-[#FFD700] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(255,215,0,0.3)]">
              TuneOra
            </h1>
          </div>

          {/* Enhanced User Welcome Card with gold styling */}
          {isLoggedIn && (
            <div className="mb-6 p-4 bg-gradient-to-br from-[#FFD700]/15 to-[#FFD700]/5 border border-[#FFD700]/30 rounded-xl backdrop-blur-sm shadow-[0_0_20px_rgba(255,215,0,0.15)]">
              <p className="text-sm font-medium text-white/90">
                {t.welcome}, <span className="text-[#FFD700] font-semibold drop-shadow-[0_0_8px_rgba(255,215,0,0.5)]">{t.user}</span>!
              </p>
            </div>
          )}
        </div>

        {/* Navigation with royal gold hover effects */}
        <nav className="flex-1 px-3 space-y-2">
          <Button
            variant={currentView === 'dashboard' ? 'default' : 'ghost'}
            className={`w-full justify-start h-12 text-base transition-all ${
              currentView === 'dashboard'
                ? 'bg-[#FFD700]/15 text-[#FFD700] hover:bg-[#FFD700]/20 border border-[#FFD700]/40 shadow-[0_0_20px_rgba(255,215,0,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-[#FFD700]/20'
            }`}
            onClick={() => onViewChange('dashboard')}
          >
            <Home className={`mr-3 h-5 w-5 ${currentView === 'dashboard' ? 'text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.5)]' : ''}`} />
            {t.dashboard || 'Your Library'}
          </Button>

          <Button
            variant={currentView === 'mashup' ? 'default' : 'ghost'}
            className={`w-full justify-start h-12 text-base transition-all ${
              currentView === 'mashup'
                ? 'bg-[#FFD700]/15 text-[#FFD700] hover:bg-[#FFD700]/20 border border-[#FFD700]/40 shadow-[0_0_20px_rgba(255,215,0,0.2)]'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-[#FFD700]/20'
            }`}
            onClick={() => onViewChange('mashup')}
          >
            <Shuffle className={`mr-3 h-5 w-5 ${currentView === 'mashup' ? 'text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.5)]' : ''}`} />
            {t.mashupGenerator || 'AI DJ Mashup'}
          </Button>
        </nav>

        {/* Enhanced Bottom Section - Language moved up */}
        <div className="p-4 space-y-10 border-t border-[#FFD700]/20 mt-auto">
          {/* Language Switcher with royal gold glow - MOVED UP */}
          <div className="p-3 bg-white/5 hover:bg-[#FFD700]/10 rounded-lg transition-all duration-300 border border-white/5 hover:border-[#FFD700]/30 hover:shadow-[0_0_15px_rgba(255,215,0,0.1)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-gray-400">
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium">{t.language || 'Language'}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={language === 'en' ? 'default' : 'outline'}
                onClick={() => setLanguage('en')}
                className={`flex-1 h-8 text-xs font-semibold transition-all ${
                  language === 'en'
                    ? 'bg-[#FFD700] text-black hover:bg-[#FFD700]/90 shadow-[0_0_15px_rgba(255,215,0,0.4)] border-[#FFD700]/50'
                    : 'border-white/10 text-gray-400 hover:text-white hover:border-[#FFD700]/40 hover:bg-[#FFD700]/5'
                }`}
              >
                English
              </Button>
              <Button
                size="sm"
                variant={language === 'te' ? 'default' : 'outline'}
                onClick={() => setLanguage('te')}
                className={`flex-1 h-8 text-xs font-semibold transition-all ${
                  language === 'te'
                    ? 'bg-[#FFD700] text-black hover:bg-[#FFD700]/90 shadow-[0_0_15px_rgba(255,215,0,0.4)] border-[#FFD700]/50'
                    : 'border-white/10 text-gray-400 hover:text-white hover:border-[#FFD700]/40 hover:bg-[#FFD700]/5'
                }`}
              >
                [translate:తెలుగు]
              </Button>
            </div>
          </div>

          {/* Enhanced Login/Logout Button */}
          <Button
            variant="outline"
            className="w-full h-11 border-white/10 hover:border-[#FFD700]/50 hover:bg-[#FFD700]/10 transition-all text-gray-400 hover:text-white hover:shadow-[0_0_15px_rgba(255,215,0,0.15)]"
            onClick={isLoggedIn ? logout : login}
          >
            {isLoggedIn ? (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                {t.logout || 'Logout'}
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                {t.login || 'Login'}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Additional ambient lighting effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(27,6,24,0.3)_100%)] pointer-events-none"></div>
    </aside>
  );
};
