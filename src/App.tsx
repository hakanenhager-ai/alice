import { useEffect, useState } from 'react';
import { WonderlandBackground } from './components/WonderlandBackground';
import { OnboardingScreen } from './components/OnboardingScreen';
import { MainMenu } from './components/MainMenu';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { AdminScreen } from './components/AdminScreen';
import { RabbitHoleGame } from './games/RabbitHoleGame';
import { PaintRosesGame } from './games/PaintRosesGame';
import {
  cachePlayer,
  registerPlayer,
  restoreCurrentPlayer,
} from './lib/playerService';
import { getInitialLanguage, saveLanguage, TEXT } from './lib/i18n';
import type { AppScreen, CharacterId, Language, Player } from './types/game';

export function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [player, setPlayer] = useState<Player | null>(null);
  const [screen, setScreen] = useState<AppScreen>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'onboarding'
  );
  const [initializing, setInitializing] = useState(true);

  const handleChangeLang = (next: Language) => {
    setLang(next);
    saveLanguage(next);
  };

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === '/admin') {
        setScreen('admin');
      } else {
        setScreen((prev) => (prev === 'admin' ? (player ? 'menu' : 'onboarding') : prev));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [player]);

  useEffect(() => {
    let active = true;
    restoreCurrentPlayer().then((restored) => {
      if (!active) return;
      if (restored) {
        setPlayer(restored);
        if (window.location.pathname !== '/admin') {
          setScreen('menu');
        }
      }
      setInitializing(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleOnboardingComplete = async (name: string, character: CharacterId) => {
    const created = await registerPlayer(name, character);
    setPlayer(created);
    setScreen('menu');
  };

  const handleSwitchPlayer = () => {
    if (player) {
      try {
        localStorage.setItem('alice_draft_name', player.name);
        localStorage.setItem('alice_draft_character', player.character);
      } catch {
        // Ignorera
      }
    }
    cachePlayer(null);
    setPlayer(null);
    setScreen('onboarding');
  };

  const handleExitAdmin = () => {
    window.history.pushState({}, '', '/');
    setScreen(player ? 'menu' : 'onboarding');
  };

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#070a14] text-white">
      <WonderlandBackground />

      {initializing ? (
        <div className="relative z-10 flex min-h-dvh items-center justify-center">
          <div className="glass-panel rounded-2xl px-6 py-4 text-sm font-bold text-slate-200">
            {TEXT[lang].openingGate}
          </div>
        </div>
      ) : screen === 'admin' ? (
        <AdminScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          onBackToApp={handleExitAdmin}
        />
      ) : !player || screen === 'onboarding' ? (
        <OnboardingScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          onComplete={handleOnboardingComplete}
        />
      ) : screen === 'menu' ? (
        <MainMenu
          lang={lang}
          onChangeLang={handleChangeLang}
          player={player}
          onNavigate={setScreen}
          onSwitchPlayer={handleSwitchPlayer}
        />
      ) : screen === 'leaderboard' ? (
        <LeaderboardScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          currentPlayer={player}
          onBack={() => setScreen('menu')}
        />
      ) : screen === 'game-hole' ? (
        <RabbitHoleGame
          lang={lang}
          player={player}
          onPlayerUpdated={setPlayer}
          onExit={() => setScreen('menu')}
        />
      ) : (
        <PaintRosesGame
          lang={lang}
          player={player}
          onPlayerUpdated={setPlayer}
          onExit={() => setScreen('menu')}
        />
      )}
    </div>
  );
}

export default App;
