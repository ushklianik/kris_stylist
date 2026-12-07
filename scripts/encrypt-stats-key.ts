// Encrypts the GoatCounter API key with the admins' password.
// Usage: node scripts/encrypt-stats-key.ts
// Prints only the `v1.…` string; paste it into STATS_KEY_ENC in src/analytics/config.ts.
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { encryptSecret } from '../src/analytics/crypto.ts';

const MIN_PASSWORD = 16;

// Output stream that swallows echo of typed characters.
let muted = false;
const out = new Writable({
  write(chunk, _enc, cb) {
    if (!muted) process.stderr.write(chunk);
    cb();
  },
});
const rl = createInterface({ input: process.stdin, output: out, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();

async function ask(prompt: string): Promise<string> {
  process.stderr.write(prompt + ' ');
  muted = true;
  const { value, done } = await lines.next();
  muted = false;
  process.stderr.write('\n');
  if (done) fail('ввод закончился раньше времени');
  return String(value).trim();
}

function fail(msg: string): never {
  process.stderr.write(`Ошибка: ${msg}\n`);
  rl.close();
  process.exit(1);
}

const key = await ask('Ключ API GoatCounter:');
if (!key) fail('пустой ключ');
const pass = await ask('Пароль:');
const again = await ask('Пароль ещё раз:');
rl.close();
if (pass !== again) fail('пароли не совпадают');
if ([...pass].length < MIN_PASSWORD) fail(`пароль короче ${MIN_PASSWORD} символов`);

const blob = await encryptSecret(key, pass);
process.stderr.write('\nВставьте эту строку в STATS_KEY_ENC в src/analytics/config.ts:\n');
process.stdout.write(blob + '\n');
