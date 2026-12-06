export type LookResult = { lookId: string; name: string };
export type Promo = { code: string; validUntil: string; percent: number };

export interface Store {
  getMe(): Promise<{ result: LookResult | null; promo: Promo | null }>;
  /** Rejects with StoreError('UNKNOWN_LOOK'). */
  saveResult(lookId: string): Promise<LookResult>;
  /** Rejects with StoreError('NO_RESULT' | 'PROMO_ENDED'). */
  revealDiscount(): Promise<Promo>;
}

export class StoreError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.name = 'StoreError';
    this.code = code;
  }
}
