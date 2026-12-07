import { useEffect, type ReactElement } from 'react';
import '@fontsource/prata/400.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import './theme.css';
import { NavProvider, useNav, type Screen } from './nav';
import About from './screens/About';
import Home from './screens/Home';
import NotInTelegram from './screens/NotInTelegram';
import RouletteStart from './screens/RouletteStart';
import Spin from './screens/Spin';
import Result from './screens/Result';
import Gift from './screens/Gift';
import { RouletteProvider } from './roulette/useRoulette';
import Services from './screens/Services';
import SvcCapsule from './screens/SvcCapsule';
import SvcOffline from './screens/SvcOffline';
import SvcRevision from './screens/SvcRevision';
import Stats from './screens/Stats';
import { getWebApp, setChrome, setupApp } from './tg/telegram';
import { track } from './analytics/track';
import { screenEvent } from './analytics/screenEvent';

// Once per page load, even if App mounts twice (StrictMode).
let appOpenSent = false;

const SCREENS: Partial<Record<Screen, () => ReactElement>> = {
  home: Home,
  about: About,
  services: Services,
  'svc-revision': SvcRevision,
  'svc-capsule': SvcCapsule,
  'svc-offline': SvcOffline,
  roulette: RouletteStart,
  spin: Spin,
  result: Result,
  gift: Gift,
  stats: Stats,
};

const DARK: Screen[] = ['roulette', 'spin', 'result', 'gift'];

function Router() {
  const { screen } = useNav();
  useEffect(() => setChrome(DARK.includes(screen) ? '#5A1220' : '#F4EEE6'), [screen]);
  useEffect(() => {
    const e = screenEvent(screen);
    if (e) track(e);
  }, [screen]);
  const View = SCREENS[screen] ?? Home;
  return <View />;
}

export default function App() {
  const inTelegram = !!getWebApp();
  useEffect(() => {
    if (!inTelegram) return;
    setupApp();
    if (!appOpenSent) {
      appOpenSent = true;
      track('app-open');
    }
  }, [inTelegram]);
  if (!inTelegram) return <NotInTelegram />;
  return (
    <NavProvider>
      <RouletteProvider>
        <Router />
      </RouletteProvider>
    </NavProvider>
  );
}
