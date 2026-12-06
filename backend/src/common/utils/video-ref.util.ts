/**
 * What a student's reply carries for a lesson video (10.156).
 *
 * The database keeps the full link the admin pasted (the editor shows it back
 * unchanged). A student only needs enough to play it: for a YouTube video that
 * is the 11-character id, which both players already accept on its own (web
 * shared/utils/videoEmbed.js, app lessons/video_embed.dart both turn a bare
 * id into youtu.be/<id>). So no ready-to-paste youtube.com link is sent.
 *
 * Kept as the stored value:
 *  - a YouTube Short: the players draw it 9:16 only when they see /shorts/;
 *  - uploaded files (/uploads/video/…), Vimeo, Drive and anything else.
 */
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_HOSTS = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'youtu.be']);

export function studentVideoRef(stored: unknown): string {
  const raw = String(stored ?? '').trim();
  if (!raw) return '';
  if (YT_ID.test(raw)) return raw;
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : raw.startsWith('//') ? `https:${raw}` : `https://${raw}`);
  } catch {
    return raw;
  }
  const host = u.hostname.replace(/^www\./, '').toLowerCase();
  if (!YT_HOSTS.has(host)) return raw;
  const path = u.pathname.split('/').filter(Boolean);
  let id = '';
  if (host === 'youtu.be') id = path[0] || '';
  else if (path[0] === 'shorts') return raw;
  else if (path[0] === 'watch') id = u.searchParams.get('v') || '';
  else if (['embed', 'live', 'v'].includes(path[0])) id = path[1] || '';
  return YT_ID.test(id) ? id : raw;
}

/**
 * 10.157: the YouTube id as students receive it — reversed, then each
 * character swapped for its mirror (a↔z, A↔Z, 0↔9, -↔_). "abc" goes out as
 * "xyz" (reversed "cba", mirrored). Doing it twice gives the id back, so the
 * same function encodes and decodes (web videoEmbed.js, app video_embed.dart,
 * the player page script all carry a copy). Not encryption: it only stops the
 * id being read straight off the reply.
 */
export function mirrorVideoKey(value: string): string {
  let out = '';
  for (let i = value.length - 1; i >= 0; i--) {
    const c = value.charCodeAt(i);
    if (c >= 97 && c <= 122) out += String.fromCharCode(219 - c);      // a..z
    else if (c >= 65 && c <= 90) out += String.fromCharCode(155 - c);  // A..Z
    else if (c >= 48 && c <= 57) out += String.fromCharCode(105 - c);  // 0..9
    else if (c === 45) out += '_';
    else if (c === 95) out += '-';
    else out += value[i];
  }
  return out;
}

/** True when a client said it reads `videoKey` (header `X-Video-Key: 1`). */
export function readsVideoKey(header?: string | string[] | null): boolean {
  const v = Array.isArray(header) ? header[0] : header;
  return String(v ?? '').trim() === '1';
}

/**
 * The video fields of a student reply. A YouTube id becomes `videoKey`
 * (mirrored) with no `videoUrl`; anything else (Shorts, uploads, Vimeo)
 * stays in `videoUrl`. `asKey` false = an installed app from before 10.157,
 * which only knows `videoUrl`: it gets the plain id, as in 10.156.
 */
export function studentVideoFields(stored: unknown, asKey: boolean): { videoUrl: string; videoKey?: string } {
  const ref = studentVideoRef(stored);
  if (asKey && YT_ID.test(ref)) return { videoUrl: '', videoKey: mirrorVideoKey(ref) };
  return { videoUrl: ref };
}
