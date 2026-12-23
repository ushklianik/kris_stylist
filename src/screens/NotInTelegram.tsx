import { Page } from '../components/ui';

export default function NotInTelegram() {
  return (
    <Page name="not-in-telegram">
      <div style={{ margin: 'auto 0', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <span className="wordmark">КРИС</span>
        <p className="lead">
          Откройте эту страницу в Telegram:{' '}
          <a href="https://t.me/kris_stylist_bot" style={{ color: 'var(--burgundy)' }}>@kris_stylist_bot</a>
        </p>
      </div>
    </Page>
  );
}
