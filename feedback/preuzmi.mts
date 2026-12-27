import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import { ucitajPostavke } from '../backend/src/postavke.ts';

/*
 * Preuzima sve komentare igrača u komentari.txt. Datoteka se svaki put napiše iznova, a original ostaje
 * u bazi. Dok baza na internetu ne postoji, čita onu na ovom računalu. Za internet treba prijava u
 * Cloudflare: "npx.cmd wrangler login" u mapi backend.
 */

export interface Redak {
  nadimak: string;
  komentar: string;
  vrijeme_unosa: string;
}

const BACKEND = resolve(import.meta.dirname, '../backend');
const DATOTEKA = resolve(import.meta.dirname, 'komentari.txt');
const UPIT = 'SELECT nadimak, komentar, vrijeme_unosa FROM komentari ORDER BY id DESC';

export function oblikuj(redci: Redak[]): string {
  const zapisi = redci.map(({ nadimak, komentar, vrijeme_unosa }) => {
    const kada = new Date(vrijeme_unosa).toLocaleString('hr-HR', { timeZone: 'Europe/Zagreb', dateStyle: 'short', timeStyle: 'short' });
    return `${nadimak}, ${kada}\n${komentar}\n`;
  });
  return [`Komentari igrača: ${redci.length}\n`, ...(zapisi.length ? zapisi : ['Još nema komentara.\n'])].join('\n');
}

/** Baza na internetu postoji tek kad u postavkama piše njezin broj. */
export const imaBazuNaInternetu = (postavke: string): boolean => /^\s*[^/\s].*"database_id"/m.test(postavke);

/** Samo čita; ako se ljestvica još nije pokretala, komentara nema. */
export function sRacunala(putanja: string): Redak[] {
  if (!existsSync(putanja)) return [];
  const baza = new DatabaseSync(putanja, { readOnly: true });
  try {
    return baza.prepare(UPIT).all() as unknown as Redak[];
  } finally {
    baza.close();
  }
}

async function sInterneta(): Promise<Redak[]> {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'zadnji-brod-ljestvica', '--remote', '--json',
      '--config', 'cloudflare/wrangler.jsonc', '--command', UPIT],
    { cwd: BACKEND, env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024, timeout: 60_000 },
  );
  const [odgovor] = JSON.parse(stdout) as [{ results: Redak[] }];
  return odgovor.results;
}

if (import.meta.main) {
  const naInternetu = imaBazuNaInternetu(readFileSync(resolve(BACKEND, 'cloudflare/wrangler.jsonc'), 'utf8'));
  try {
    const redci = naInternetu ? await sInterneta() : sRacunala(ucitajPostavke().baza);
    writeFileSync(DATOTEKA, oblikuj(redci));
    console.log(`Komentari igrača${naInternetu ? '' : ' (s ovog računala)'}: ${redci.length}, spremljeni u feedback/komentari.txt`);
  } catch {
    console.error(naInternetu ? 'Komentari se nisu mogli preuzeti. Provjeri internet i prijavu u Cloudflare (feedback/PROCITAJ.md).' : 'Komentari se nisu mogli pročitati. Provjeri BAZA u backend/.env.');
    process.exitCode = 1;
  }
}
