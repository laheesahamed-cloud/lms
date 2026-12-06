"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentVideoRef = studentVideoRef;
exports.mirrorVideoKey = mirrorVideoKey;
exports.readsVideoKey = readsVideoKey;
exports.studentVideoFields = studentVideoFields;
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_HOSTS = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'youtu.be']);
function studentVideoRef(stored) {
    const raw = String(stored ?? '').trim();
    if (!raw)
        return '';
    if (YT_ID.test(raw))
        return raw;
    let u;
    try {
        u = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : raw.startsWith('//') ? `https:${raw}` : `https://${raw}`);
    }
    catch {
        return raw;
    }
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (!YT_HOSTS.has(host))
        return raw;
    const path = u.pathname.split('/').filter(Boolean);
    let id = '';
    if (host === 'youtu.be')
        id = path[0] || '';
    else if (path[0] === 'shorts')
        return raw;
    else if (path[0] === 'watch')
        id = u.searchParams.get('v') || '';
    else if (['embed', 'live', 'v'].includes(path[0]))
        id = path[1] || '';
    return YT_ID.test(id) ? id : raw;
}
function mirrorVideoKey(value) {
    let out = '';
    for (let i = value.length - 1; i >= 0; i--) {
        const c = value.charCodeAt(i);
        if (c >= 97 && c <= 122)
            out += String.fromCharCode(219 - c);
        else if (c >= 65 && c <= 90)
            out += String.fromCharCode(155 - c);
        else if (c >= 48 && c <= 57)
            out += String.fromCharCode(105 - c);
        else if (c === 45)
            out += '_';
        else if (c === 95)
            out += '-';
        else
            out += value[i];
    }
    return out;
}
function readsVideoKey(header) {
    const v = Array.isArray(header) ? header[0] : header;
    return String(v ?? '').trim() === '1';
}
function studentVideoFields(stored, asKey) {
    const ref = studentVideoRef(stored);
    if (asKey && YT_ID.test(ref))
        return { videoUrl: '', videoKey: mirrorVideoKey(ref) };
    return { videoUrl: ref };
}
//# sourceMappingURL=video-ref.util.js.map