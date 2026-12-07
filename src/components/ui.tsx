import type { ReactNode } from 'react';
import { useNav } from '../nav';
import { openKrisChat } from '../tg/telegram';
import { track } from '../analytics/track';
import { writeEvent } from '../analytics/screenEvent';
import { ArrowLeft, Plane } from './icons';

export function Page({ name, children, className = '' }: { name: string; children: ReactNode; className?: string }) {
  return (
    <main data-screen={name} className={'page ' + className}>
      {children}
    </main>
  );
}

/** Top bar: back arrow, centred label, spacer. */
export function ScreenHeader({ label, wordmark = false }: { label: string; wordmark?: boolean }) {
  const { pop } = useNav();
  return (
    <div className="topbar">
      <button type="button" className="icon-btn" aria-label="Назад" onClick={pop}>
        <ArrowLeft />
      </button>
      <span className={wordmark ? 'wordmark wordmark--sm' : 'eyebrow'}>{label}</span>
      <span style={{ width: 34 }} />
    </div>
  );
}

/** Main button; without onClick it opens the chat with Kris and counts `write/<screen>`. */
export function Cta({ children, onClick, icon = false }: { children: ReactNode; onClick?: () => void; icon?: boolean }) {
  const { screen } = useNav();
  const writeKris = () => {
    track(writeEvent(screen));
    openKrisChat();
  };
  return (
    <button type="button" className="cta" onClick={onClick ?? writeKris}>
      {icon && <Plane />}
      {children}
    </button>
  );
}

export function WriteKris() {
  return <Cta icon>Написать Крис</Cta>;
}

export const Spacer = ({ min = 0 }: { min?: number }) => <div style={{ flexGrow: 1, minHeight: min }} />;

export const img = (path: string) => import.meta.env.BASE_URL + path;
