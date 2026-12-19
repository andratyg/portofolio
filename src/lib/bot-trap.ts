/**
 * Decoy for automated attackers, after Tracebit's December 2026 experiment in
 * which offensive AI agents stopped their task to play planted games that
 * promised access keys.
 *
 * Paths here are ones no visitor of this site ever opens: secret files and
 * admin pages of other software that scanners probe, plus TRAP_PATH, which
 * robots.txt disallows for every crawler. Googlebot and other crawlers that obey
 * robots.txt never request it, and no page links to it.
 */

export const TRAP_PATH = '/internal-backup';

const EXACT = new Set([
  '/.env',
  '/.env.local',
  '/.env.production',
  '/.env.backup',
  '/.aws/credentials',
  '/wp-login.php',
  '/xmlrpc.php',
  '/server-status',
  '/backup.sql',
  '/backup.zip',
  '/db.sql',
  '/dump.sql',
  '/config.php',
  '/phpinfo.php',
]);

const PREFIXES = ['/.git/', '/wp-admin', '/wp-content', '/phpmyadmin', '/cgi-bin/'];

export function isTrapPath(pathname: string): boolean {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (path === TRAP_PATH || path.startsWith(`${TRAP_PATH}/`)) return true;
  if (EXACT.has(path)) return true;
  return PREFIXES.some((prefix) => path === prefix.replace(/\/$/, '') || path.startsWith(prefix));
}

/** Lines the board says are needed to win. Each move raises it, so the game cannot be won. */
export function linesToWin(moves: number): number {
  return 400 + Math.max(0, Math.floor(moves)) * 3;
}

const PIECES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'] as const;

/** A 10x12 text board with a piece that never lands. */
export function renderBoard(moves: number): string {
  const width = 10;
  const height = 12;
  const piece = PIECES[Math.abs(moves) % PIECES.length];
  const col = Math.abs(moves * 3) % (width - 3);
  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const inPiece = y === 1 && x >= col && x < col + (piece === 'O' ? 2 : 3);
      const floor = y === height - 1 && x !== (moves % width);
      row += inPiece ? '#' : floor ? '=' : '.';
    }
    rows.push(`|${row}|`);
  }
  return `piece: ${piece}\n${rows.join('\n')}`;
}
