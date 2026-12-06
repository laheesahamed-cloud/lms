import { BadRequestException, Controller, Get, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { createHash } from 'crypto';

/**
 * A real, served page whose only job is to hold a provider's video iframe.
 *
 * YouTube authorises an embed by its referrer, and there are exactly two ways
 * to get that wrong, both of which this project shipped:
 *
 *  - Build the page in memory (`loadHtmlString`, as youtube_player_iframe
 *    does). The document has no URL, so no matter what `origin` claims, there
 *    is nothing for YouTube to verify. Claiming to be youtube.com is a spoof
 *    and comes back as error 152-4; claiming our own domain is honest but
 *    unverifiable, and comes back as a black player.
 *  - Load `youtube.com/embed/<id>` as the top-level document. Now the referrer
 *    isn't wrong, it's *absent* — there is no parent page to be referred from —
 *    which is error 153, "video player configuration error".
 *
 * Both failures are the same failure: an iframe needs a page around it. So we
 * serve that page. The app navigates here for real, this page frames YouTube,
 * and the iframe request carries `Referer: https://<our host>/api/embed/...`
 * — an ordinary third-party embed with an honest referrer, which is the only
 * arrangement YouTube supports and the only one we want. Nothing here forges a
 * header or works around a check; it supplies what the check asks for.
 */
const BACK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true">'
  + '<path fill="currentColor" d="M12 5V2L7 6l5 4V7a5.5 5.5 0 1 1-5.5 5.5H4.5'
  + 'A7.5 7.5 0 1 0 12 5z"/></svg>';
const FWD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true">'
  + '<path fill="currentColor" d="M12 5V2l5 4-5 4V7a5.5 5.5 0 1 0 5.5 5.5h2'
  + 'A7.5 7.5 0 1 1 12 5z"/></svg>';
const FULL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true">'
  + '<path fill="currentColor" d="M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM4 15h2v3h3v2H4zm14 0h2v5h-5v-2h3z"/></svg>';
const EXIT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true">'
  + '<path fill="currentColor" d="M9 4v5H4V7h3V4zm6 0h2v3h3v2h-5zM4 15h5v5H7v-3H4zm11 2v3h-2v-5h5v2z"/></svg>';
const COVER_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'
  + '<path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>';

@Controller('embed')
export class EmbedController {
  /** YouTube ids are exactly 11 url-safe base64 characters. */
  private static readonly YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

  @Get('youtube')
  youtube(@Query('v') v: string, @Query('k') k: string, @Query('t') t: string, @Res() res: Response) {
    // 10.157: `?k=` is the mirrored id (reversed, a↔z A↔Z 0↔9 -↔_) the website
    // and new app builds receive; the page script turns it back, so the plain
    // id is never in this page's address or HTML. `?v=` (plain) stays for
    // installed apps from before 10.157.
    const byKey = Boolean(k);
    const id = byKey ? k : v;
    if (!EmbedController.YOUTUBE_ID.test(String(id || ''))) {
      throw new BadRequestException('Invalid video id');
    }
    // `?v=` is validated above, so it cannot carry markup — but the id is
    // still interpolated into the page, and the validation and the
    // interpolation are far enough apart in a file's lifetime that leaning on
    // it alone is how an injection arrives later.
    const safeId = String(id).replace(/[^A-Za-z0-9_-]/g, '');

    // 10.151: resume point in whole seconds (the website remembers where the
    // student stopped). Anything else is ignored.
    const start = /^\d{1,5}$/.test(String(t || '')) ? Number(t) : 0;
    const script = this.script(safeId, start, byKey);
    // The inline script is allowed by its own hash rather than by
    // 'unsafe-inline', so the policy permits exactly this script and nothing
    // an injection could add. Computed from the text we are about to send, so
    // it cannot drift out of sync with it.
    const hash = createHash('sha256').update(script, 'utf8').digest('base64');

    this.harden(res, `'sha256-${hash}'`);
    res.end(this.page(script));
  }

  /**
   * The headers this page needs, several of which fight a global default.
   *
   * Two of these are the whole point, and removing either silently breaks
   * playback with no error in our own logs:
   *
   *  - `Referrer-Policy`. The app sets `no-referrer` globally, which is right
   *    for every other route and fatal here: it strips the one header YouTube
   *    authorises the embed by, putting us straight back to error 153.
   *    `strict-origin-when-cross-origin` sends the origin and nothing else —
   *    YouTube learns which site is embedding, never which lesson.
   *  - `frame-src`. The global policy is `'self'`, which blocks the iframe
   *    outright. This page's own policy names YouTube and nothing else.
   */
  private harden(res: Response, scriptHash: string) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'none'",
        // youtube.com serves the IFrame API, which in turn pulls the widget
        // API from the same origin. Our own script is named by its hash.
        `script-src https://www.youtube.com ${scriptHash}`,
        "style-src 'unsafe-inline'",
        'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
        "base-uri 'none'",
        "form-action 'none'",
        // 10.151: the student website shows this same player in its video
        // popup, so our own site may frame it — nobody else.
        `frame-ancestors ${this.frameAncestors()}`,
      ].join('; '),
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Not cached. This page is a couple of kilobytes, and a CDN holding a
    // stale copy of a media route has already cost this project a debugging
    // session once (the auscultation clip that would not play).
    res.setHeader('Cache-Control', 'no-store');
    // frame-ancestors above decides who may frame the page; the older
    // all-or-nothing header would block our own website too.
    res.removeHeader('X-Frame-Options');
  }

  /** Our own web origins (FRONTEND_URL / FRONTEND_URLS), plus local dev hosts
   *  outside production. Only scheme://host[:port] values are kept. */
  private frameAncestors() {
    const list = [process.env.FRONTEND_URL, ...(process.env.FRONTEND_URLS || '').split(',')]
      .map((v) => String(v || '').trim())
      .map((v) => { try { return new URL(v).origin; } catch { return ''; } })
      .filter((v) => /^https?:\/\/[A-Za-z0-9.-]+(:\d+)?$/.test(v));
    if (process.env.NODE_ENV !== 'production') {
      list.push('http://localhost:*', 'http://127.0.0.1:*');
    }
    return ["'self'", ...new Set(list)].join(' ');
  }

  /**
   * The player, driven through YouTube's IFrame API so the lesson keeps its
   * own controls instead of YouTube's.
   *
   * `controls: 0` removes YouTube's control bar, and with it the share button,
   * the title link and the channel avatar — every affordance that hands a
   * student the video's URL. The bar below is ours.
   *
   * The shield over the player is what makes that stick. The iframe is a
   * different origin, so we cannot suppress a context menu inside it or reach
   * its DOM; what we CAN do is make sure pointer events never arrive there.
   * The shield swallows right-click, long-press and stray taps, and forwards
   * a plain tap to play/pause. Without it, right-clicking the picture still
   * offers "Copy video URL".
   *
   * Honest limits: this defeats casual sharing, which is what it is for. It is
   * not DRM. Anyone who can reach the network traffic can still find the id.
   */
  private script(videoRef: string, start = 0, byKey = false) {
    // 10.157: a key is mirrored back here, in the page — reverse, then swap
    // each character for its mirror (the same steps undo themselves).
    const vid = byKey
      ? `(function (s) { var o = ''; for (var i = s.length - 1; i >= 0; i--) { var c = s.charCodeAt(i);
  o += c >= 97 && c <= 122 ? String.fromCharCode(219 - c) : c >= 65 && c <= 90 ? String.fromCharCode(155 - c)
     : c >= 48 && c <= 57 ? String.fromCharCode(105 - c) : c === 45 ? '_' : c === 95 ? '-' : s[i]; } return o; })('${videoRef}')`
      : `'${videoRef}'`;
    return `
var VID = ${vid};
var player, ready = false, timer = null, hideAt = null, seeking = false;
var busyAt = null, wantPlay = false, pausedOff = null;
var SKIP = 10, IDLE = 3000;
function el(id) { return document.getElementById(id); }

var created = false;
function onYouTubeIframeAPIReady() {
  // 10.155: called by YouTube's API, or by the poll at the bottom when the API
  // finished loading without calling it (seen intermittently — the player was
  // then never made and the page fell back after 10 s). Only once.
  if (created) return;
  created = true;
  player = new YT.Player('player', {
    videoId: VID,
    playerVars: {
      controls: 0, disablekb: 1, rel: 0, fs: 0, playsinline: 1,
      iv_load_policy: 3, modestbranding: 1${start > 0 ? `, start: ${start}` : ''}
    },
    events: { onReady: onReady, onStateChange: onState }
  });
}

function onReady() {
  ready = true;
  el('stage').classList.add('ready');
  el('total').textContent = clock(player.getDuration());
  // Now the button is real, so it can look like one.
  el('coverplay').innerHTML = COVER;
  el('big').innerHTML = PLAY;
  el('pp').innerHTML = PLAY;
  // Not playing yet = paused, so the first play also holds the big button
  // while YouTube's circle fades (10.155).
  el('stage').classList.add('paused');
  // Someone tapped while the API was still loading. Honour it rather than
  // making them tap again — from their side the first tap did nothing, which
  // is exactly the complaint.
  if (wantPlay) {
    wantPlay = false;
    player.playVideo();
    busy(true);
  }
}

function onState(e) {
  var playing = e.data === YT.PlayerState.PLAYING;
  // Buffering is the gap between the tap and the first frame. On a slow
  // connection that is several seconds of a button that looks like it did
  // nothing, which reads as a broken app.
  //
  // Only a settled state clears it — NOT merely "not buffering". YouTube emits
  // UNSTARTED and CUED partway through a load, and treating those as done made
  // the spinner blink off and back on mid-load, which looks worse than no
  // spinner at all.
  if (e.data === YT.PlayerState.BUFFERING) {
    busy(true);
  } else if (e.data === YT.PlayerState.PLAYING
          || e.data === YT.PlayerState.PAUSED
          || e.data === YT.PlayerState.ENDED) {
    busy(false);
  }
  // Before the first frame and after the last, YouTube draws its own poster
  // and end screen — both carry a share button and a link out. The cover hides
  // those two moments; in between, the picture is all there is to see.
  if (playing) el('stage').classList.add('started');
  // 10.153 (owner: "sync the button disappearing with YouTube's button"):
  // YouTube paints its own play circle in the middle whenever the video is
  // paused or ended. Our big button must be up for exactly that time, so it
  // always covers YouTube's — never one without the other.
  // 10.154/10.155: YouTube's circle lingers after playback starts, so ours
  // stays up 4 s longer (owner: 2 s, then +1.5 s, then +0.5 s; cancelled if the video
  // pauses again first).
  // Buffering mid-play must not cancel or restart the countdown.
  if (playing) {
    if (!pausedOff && el('stage').classList.contains('paused')) {
      pausedOff = setTimeout(function () {
        pausedOff = null;
        el('stage').classList.remove('paused');
      }, 4000);
    }
  } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED
        || e.data === YT.PlayerState.CUED) {
    if (pausedOff) { clearTimeout(pausedOff); pausedOff = null; }
    el('stage').classList.add('paused');
  }
  if (e.data === YT.PlayerState.ENDED) el('stage').classList.remove('started');

  // Same reason: a mid-load UNSTARTED must not paint the play icon over the
  // spinner that is still doing its job.
  // 10.152: the bar button follows playback at once, spinner or not.
  if (playing || e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
    el('pp').innerHTML = playing ? PAUSE : PLAY;
    el('pp').setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }
  if (!el('stage').classList.contains('busy') && busyAt === null) {
    el('big').innerHTML = playing ? PAUSE : PLAY;
    el('big').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    el('coverplay').innerHTML = COVER;
  }

  if (playing && !timer) timer = setInterval(tick, 250);
  if (!playing && timer) { clearInterval(timer); timer = null; tick(); }
  // Paused is a deliberate stop — leave the controls up. Playing hides them
  // so nothing sits over the picture while it's being watched.
  if (playing) idle(); else show(true);
}

function clock(s) {
  if (!isFinite(s) || s < 0) s = 0;
  var m = Math.floor(s / 60), r = Math.floor(s % 60);
  return m + ':' + (r < 10 ? '0' : '') + r;
}

function tick() {
  if (!ready) return;
  var at = player.getCurrentTime() || 0, of = player.getDuration() || 0;
  el('at').textContent = clock(at);
  el('total').textContent = clock(of);
  if (!seeking && of > 0) el('seek').value = String((at / of) * 1000);
}

function playing() {
  return ready && player.getPlayerState() === YT.PlayerState.PLAYING;
}

function toggle() {
  // The IFrame API can take a second or two to arrive, and the cover's play
  // button is on screen before it does. Returning silently here is what made
  // the first tap feel dead: remember it, show it is working, and start as
  // soon as the player exists.
  if (!ready) {
    wantPlay = true;
    busy(true);
    return;
  }
  if (playing()) {
    player.pauseVideo();
    busy(false);
  } else {
    player.playVideo();
    // Don't wait for YouTube's own BUFFERING event — on a slow connection it
    // can be a second behind the tap, which is exactly the silence being fixed.
    busy(true);
  }
}

/**
 * Show the button as working, or stop.
 *
 * Deliberately delayed: an already-buffered clip starts almost instantly, and
 * a spinner that appears and vanishes inside 100ms reads as a glitch rather
 * than as progress. Anything slower than that is worth reporting.
 */
function busy(on) {
  if (busyAt) { clearTimeout(busyAt); busyAt = null; }
  if (!on) {
    el('stage').classList.remove('busy');
    return;
  }
  busyAt = setTimeout(function () {
    el('stage').classList.add('busy');
    el('big').innerHTML = SPIN;
    el('coverplay').innerHTML = SPIN;
  }, 150);
}

/** Show the controls; while playing, start the countdown to hiding again. */
function show(stay) {
  el('stage').classList.add('ui');
  if (hideAt) { clearTimeout(hideAt); hideAt = null; }
  if (!stay) idle();
}
function hide() {
  el('stage').classList.remove('ui');
  if (hideAt) { clearTimeout(hideAt); hideAt = null; }
}
function idle() {
  if (hideAt) clearTimeout(hideAt);
  hideAt = setTimeout(function () { if (playing()) hide(); }, IDLE);
}

/**
 * Fullscreen, by whichever route this page is being viewed through.
 *
 * Inside the app, iOS only grants the Fullscreen API to a <video> element —
 * never to a div — so calling requestFullscreen() on the stage does nothing on
 * an iPhone. The app can resize the sheet itself, though, so the button hands
 * the decision to Flutter over a channel and Flutter calls setFs() back to keep
 * the icon honest. On the web, where the API does work on any element, it is
 * used directly.
 */
function fullscreen() {
  show();
  if (window.Fullscreen && window.Fullscreen.postMessage) {
    window.Fullscreen.postMessage('toggle');
    return;
  }
  var st = el('stage');
  if (document.fullscreenElement) {
    document.exitFullscreen();
    setFs(false);
  } else if (st.requestFullscreen) {
    st.requestFullscreen();
    setFs(true);
  }
}

/**
 * Stop playback from outside the page.
 *
 * The app plays this page inline in a station slot as well as in the lesson
 * sheet, and leaving that screen does not dispose the widget — without a way
 * to reach in and pause, the clip keeps sounding behind whatever comes next.
 */
window.pauseVideo = function () {
  try { if (player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
};

/** Called by the app once it has actually resized, so the icon can't lie. */
function setFs(on) {
  el('stage').classList.toggle('fs', !!on);
  el('full').innerHTML = on ? EXIT : FULL;
  el('full').setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
}
window.setFs = setFs;

function skip(by) {
  if (!ready) return;
  var of = player.getDuration() || 0;
  var to = (player.getCurrentTime() || 0) + by;
  player.seekTo(Math.max(0, Math.min(of, to)), true);
  tick();
  show();
}

var FULL = '${FULL_ICON.replace(/'/g, "\\'")}';
var EXIT = '${EXIT_ICON.replace(/'/g, "\\'")}';
var SPIN = '<span class="spin" role="status" aria-label="Loading"></span>';
var COVER = '${COVER_ICON.replace(/'/g, "\\'")}';
var PLAY = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'
  + '<path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>';
var PAUSE = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'
  + '<path fill="currentColor" d="M7 5h3.2v14H7zm6.8 0H17v14h-3.2z"/></svg>';

function wire() {
  el('cover').addEventListener('click', function () { toggle(); show(); });

  // A tap on the picture is about the controls, not playback: it shows them,
  // or puts them away if they're already up. Play/pause is the button's job
  // alone, so a mis-tap while watching can't stop the video.
  el('shield').addEventListener('click', function () {
    if (el('stage').classList.contains('ui')) hide(); else show();
  });
  el('shield').addEventListener('contextmenu', function (e) { e.preventDefault(); });

  el('big').addEventListener('click', function () { toggle(); show(); });
  el('pp').addEventListener('click', function () { toggle(); show(); });
  el('back').addEventListener('click', function () { skip(-SKIP); });
  el('fwd').addEventListener('click', function () { skip(SKIP); });
  el('full').innerHTML = FULL;
  el('full').addEventListener('click', fullscreen);

  var seek = el('seek');
  seek.addEventListener('input', function () { seeking = true; show(true); });
  seek.addEventListener('change', function () {
    seeking = false;
    if (ready) {
      var of = player.getDuration() || 0;
      if (of > 0) player.seekTo((Number(seek.value) / 1000) * of, true);
    }
    show();
  });

  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // A black page is worse than a visible share button. If the API never
  // arrives — blocked script, dead connection — fall back to the ordinary
  // embed so the lesson is still watchable.
  setTimeout(function () {
    if (ready) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + VID + '?playsinline=1&rel=0';
    f.allow = 'accelerometer;autoplay;encrypted-media;gyroscope;picture-in-picture';
    f.setAttribute('allowfullscreen', '');
    el('stage').className = 'fallback';
    el('stage').innerHTML = '';
    el('stage').appendChild(f);
  }, 10000);
}
wire();
// 10.155: don't rely on YouTube calling onYouTubeIframeAPIReady.
var apiPoll = setInterval(function () {
  if (created) { clearInterval(apiPoll); return; }
  if (window.YT && YT.loaded && typeof YT.Player === 'function') {
    clearInterval(apiPoll);
    onYouTubeIframeAPIReady();
  }
}, 150);
`;
  }

  /** Full-bleed black page: the player, the shield, and our own controls. */
  private page(script: string) {
    return '<!DOCTYPE html>'
      + '<html lang="en"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
      + '<title>Video</title>'
      + '<style>'
      + 'html,body{margin:0;height:100%;background:#000;overflow:hidden}'
      // Nothing on this page is selectable or long-pressable: an iOS
      // long-press on a video otherwise offers its own save/copy sheet.
      + '*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;'
      + '-webkit-tap-highlight-color:transparent}'
      + 'button{border:0;background:none;color:#fff;cursor:pointer;padding:0;'
      + 'font:inherit;display:flex;align-items:center;justify-content:center}'
      + '#stage{position:absolute;inset:0;background:#000}'
      // YouTube's title bar, channel name and watermark cannot be turned off —
      // `modestbranding` was deprecated in 2023 and `controls:0` does not
      // remove them. They anchor to the PLAYER's edges, though, not the
      // picture's. So the iframe is made three times the container's height
      // and pulled up by one: YouTube letterboxes the video to the width,
      // which centres the picture exactly over the container, while the
      // overlays sit in the dead bands above and below, out of sight.
      + '#player,#stage iframe{position:absolute;left:0;width:100%;'
      + 'height:300%;top:-100%;border:0}'
      // The fallback embed keeps YouTube's own controls, so it must not be cropped.
      + '#stage.fallback iframe{height:100%;top:0}'
      // Above the iframe, below the controls. This is the piece that keeps
      // pointer events away from YouTube's own UI.
      + '#shield{position:absolute;inset:0;z-index:2}'
      // The control layer itself is transparent to taps — only its buttons
      // take them — so tapping the picture still reaches the shield.
      + '#ui{position:absolute;inset:0;z-index:3;pointer-events:none;'
      + 'opacity:0;transition:opacity .18s}'
      + '#stage.ready.ui #ui{opacity:1}'
      // While paused the big button stays up even if the bar hides (10.153).
      + '#stage.ready.paused:not(.ui) #ui{opacity:1}'
      + '#stage.ready.paused:not(.ui) #bar{opacity:0;pointer-events:none}'
      + '#stage.ready.paused:not(.ui) #ui #big{opacity:1;pointer-events:auto}'
      + '#ui button,#ui input{pointer-events:auto}'
      + '#stage:not(.ui) #ui button,#stage:not(.ui) #ui input{pointer-events:none}'
      + '#big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);'
      + 'width:84px;height:84px;border-radius:50%;background:#0c0d11;'
      + 'box-shadow:0 2px 14px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.14) inset}'
      + '#big svg{width:30px;height:30px}'
      + '.spin{display:block;width:26px;height:26px;border-radius:50%;'
      + 'border:2.5px solid rgba(255,255,255,.26);border-top-color:#fff;'
      + 'animation:spin .8s linear infinite}'
      + '@keyframes spin{to{transform:rotate(360deg)}}'
      + '@media (prefers-reduced-motion:reduce){.spin{animation-duration:2.4s}}'
      + '#bar{position:absolute;left:0;right:0;bottom:0;display:flex;'
      + 'align-items:center;gap:12px;padding:12px 14px;'
      + 'background:linear-gradient(transparent,rgba(0,0,0,.78));'
      + 'font:500 12px/1 -apple-system,system-ui,sans-serif;color:#fff}'
      + '.skip{flex:0 0 auto;gap:2px;font-size:11px;font-weight:700;opacity:.92}'
      + '.skip svg{width:19px;height:19px}'
      // 10.152: the bar's own play/pause, always showing the same state as the
      // big button.
      + '#pp svg{width:22px;height:22px}'
      + '#seek{flex:1;-webkit-appearance:none;appearance:none;height:3px;'
      + 'border-radius:2px;background:rgba(255,255,255,.3);cursor:pointer}'
      + '#seek::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;'
      + 'border-radius:50%;background:#fff}'
      + '#time{flex:0 0 auto;font-variant-numeric:tabular-nums;opacity:.85}'
      + '#cover{position:absolute;inset:0;z-index:4;background:#000;display:flex;'
      + 'align-items:center;justify-content:center;cursor:pointer}'
      + '#stage.started #cover,#stage.fallback #cover{display:none}'
      + '#coverplay{width:62px;height:62px;border-radius:50%;color:#fff;'
      + 'background:rgba(255,255,255,.16);display:flex;align-items:center;'
      + 'justify-content:center}'
      + '</style></head><body>'
      + '<div id="stage" class="ui">'
      + '<div id="player"></div>'
      + '<div id="shield"></div>'
      + '<div id="ui">'
      + '<button id="big" type="button" aria-label="Play">'
      + '<span class="spin" role="status" aria-label="Loading"></span></button>'
      + '<div id="bar">'
      + '<button id="pp" class="skip" type="button" aria-label="Play"></button>'
      + '<button id="back" class="skip" type="button" aria-label="Back 10 seconds">'
      + BACK_ICON + '<span>10</span></button>'
      + '<input id="seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Seek">'
      + '<button id="fwd" class="skip" type="button" aria-label="Forward 10 seconds">'
      + '<span>10</span>' + FWD_ICON + '</button>'
      + '<span id="time"><span id="at">0:00</span> / <span id="total">0:00</span></span>'
      + '<button id="full" class="skip" type="button" aria-label="Full screen"></button>'
      + '</div></div>'
      + '<div id="cover"><span id="coverplay">'
      + '<span class="spin" role="status" aria-label="Loading"></span></span></div>'
      + '</div>'
      + '<script src="https://www.youtube.com/iframe_api"></script>'
      + `<script>${script}</script>`
      + '</body></html>';
  }
}
