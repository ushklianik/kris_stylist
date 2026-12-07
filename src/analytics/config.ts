// GoatCounter settings. The site code is not a secret; the API key is
// encrypted with the admins' password (see scripts/encrypt-stats-key.ts).

/** `<code>` in https://<code>.goatcounter.com. Empty = counter disabled. */
export const GC_CODE: string = 'vladnnen';

/** API key encrypted by scripts/encrypt-stats-key.ts (`v1.…`). Empty = stats screen not configured. */
export const STATS_KEY_ENC: string = 'v1.Kch-tIfI51dSh0smglnYEg.5CxJ58z4wxeKcvuQ.lsGG7nQ1fOLNh2wTLnXCUFjIe8lTNjJpeskgSlk9jhLB8fQQka2Dab_rnITrkBmUgmXN5gMSK5HbNRSAS4-xDpQX1w';

/** First day of «Всё время» (Minsk date the counter went live). */
export const ALL_TIME_START = '2026-12-07';

export const gcBase = () => `https://${GC_CODE}.goatcounter.com`;
