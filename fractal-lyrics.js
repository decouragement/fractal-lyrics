// @name Fractal Lyrics
// @description Multi-source synchronized lyrics
// @version 2.1.1

module.exports = {
    contentScript() {
        return '(' + function () {

            window.__scrpc_cleanup_fractal_lyrics?.();

            // Font fix
            const patchedDocuments = new WeakSet();
            const fontStyles = new Set();
            const frameHooks = new Map();

            function applyFont(doc) {
                try {
                    if (!doc?.head || patchedDocuments.has(doc)) return;
                    const style = doc.createElement('style');
                    style.textContent = `
                        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
                        html, body, body *:not(svg):not(svg *):not(i) {
                            font-family: 'Montserrat', sans-serif !important;
                        }
                    `;
                    doc.head.append(style);
                    patchedDocuments.add(doc);
                    fontStyles.add(style);
                } catch {}
            }

            function patchFrames() {
                for (const [frame, handler] of frameHooks) {
                    if (!frame.isConnected) {
                        frame.removeEventListener('load', handler);
                        frameHooks.delete(frame);
                    }
                }
                document.querySelectorAll('iframe').forEach(frame => {
                    if (!frameHooks.has(frame)) {
                        const handler = () => {
                            try { applyFont(frame.contentDocument); } catch {}
                        };
                        frame.addEventListener('load', handler);
                        frameHooks.set(frame, handler);
                    }
                    try { applyFont(frame.contentDocument); } catch {}
                });
            }

            applyFont(document);
            patchFrames();
            const fontObserver = new MutationObserver(patchFrames);
            fontObserver.observe(document.documentElement, {
                childList: true,
                subtree: true
            });

            const style = document.createElement('style');

            style.textContent = `

                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700&display=swap');

                #fl-toggle,
                #fl-toggle span,
                #fl-panel,
                #fl-panel * {
                    font-family: 'Montserrat', sans-serif !important;
                    font-size: 15px !important;
                    font-weight: 700 !important;
                    text-shadow: none !important;
                    animation: none !important;
                    transition: none !important;
                }

                #fl-toggle {
                    position: static !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;

                    gap: 6px !important;

                    width: auto !important;
                    height: 32px !important;

                    padding: 0 6px !important;
                    margin: 0 8px !important;

                    background: transparent !important;
                    border: none !important;
                    box-shadow: none !important;

                    color: #d4d4d4 !important;

                    cursor: pointer;
                    flex-shrink: 0;
                }

                #fl-toggle svg {
                    width: 19px !important;
                    height: 19px !important;
                    min-width: 19px !important;

                    fill: none !important;
                    stroke: currentColor !important;
                    color: inherit !important;
                }

                #fl-toggle svg * {
                    fill: none !important;
                    stroke: currentColor !important;
                }

                #fl-toggle span {
                    color: inherit !important;
                }

                #fl-toggle:hover,
                #fl-toggle.fl-open {
                    color: #ffffff !important;
                }

                #fl-panel {
                    position: fixed;

                    right: 24px;
                    bottom: 65px;

                    width: min(380px, 90vw);
                    height: min(520px, 65vh);

                    z-index: 10000;

                    background: #141414 !important;
                    border: 1px solid #303030 !important;

                    display: flex;
                    flex-direction: column;

                    box-shadow: none !important;

                    color: #d4d4d4 !important;
                }

                #fl-panel[hidden] {
                    display: none !important;
                }

                #fl-panel #fl-head {
                    padding: 16px;

                    border-bottom: 1px solid #303030;

                    color: #d4d4d4 !important;

                    line-height: 1.5 !important;

                    overflow-wrap: anywhere;
                }

                #fl-panel #fl-lines {
                    position: relative;

                    overflow-y: auto;
                    overflow-x: hidden;

                    flex: 1;
                    min-height: 0;

                    padding: 20px;

                    white-space: pre-wrap;
                    overflow-wrap: anywhere;

                    line-height: 1.6 !important;

                    scrollbar-width: none;
                    scroll-behavior: auto !important;

                    color: #707070 !important;
                }

                #fl-lines::-webkit-scrollbar {
                    display: none;
                }

                #fl-panel #fl-lines .fl-line {
                    display: block;

                    color: #707070 !important;

                    font-family: 'Montserrat', sans-serif !important;
                    font-size: 15px !important;
                    font-weight: 700 !important;

                    line-height: 1.6 !important;

                    margin: 0 0 16px !important;

                    opacity: 1 !important;

                    background: transparent !important;
                }

                #fl-panel #fl-lines .fl-line.fl-active {
                    color: #ffffff !important;

                    font-size: 15px !important;
                    font-weight: 700 !important;

                    opacity: 1 !important;
                }

                #fl-panel #fl-lines .fl-line[hidden] {
                    display: none !important;
                }

                #fl-panel #fl-lines .fl-plain {
                    color: #707070 !important;

                    font-size: 15px !important;
                    font-weight: 700 !important;

                    line-height: 1.6 !important;

                    white-space: pre-wrap;
                }

                #fl-panel #fl-footer {
                    padding: 10px 16px;

                    border-top: 1px solid #303030;

                    color: #707070 !important;

                    line-height: 1.4 !important;
                }
            `;

            document.head.append(style);

            // Button

            const button = document.createElement('button');

            button.id = 'fl-toggle';
            button.type = 'button';
            button.title = 'Lyrics';

            button.setAttribute('aria-label', 'Lyrics');
            button.setAttribute('aria-expanded', 'false');

            button.innerHTML = `
                <svg viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2"
                     stroke-linecap="round"
                     stroke-linejoin="round">

                    <path d="M3 6h13M3 12h10M3 18h8"/>
                    <path d="M21 6v10"/>
                    <ellipse cx="18" cy="16" rx="3" ry="2"/>

                </svg>

                <span>Lyrics</span>
            `;

            // Panel

            const panel = document.createElement('section');

            panel.id = 'fl-panel';
            panel.hidden = true;

            const head = document.createElement('div');

            head.id = 'fl-head';
            head.textContent = 'Fractal Lyrics';

            const lines = document.createElement('div');

            lines.id = 'fl-lines';
            lines.textContent = 'Включи трек';

            const footer = document.createElement('div');

            footer.id = 'fl-footer';
            footer.textContent = 'Fractal Lyrics v2.1.1';

            panel.append(head, lines, footer);

            document.body.append(panel);

            // State

            let key = '';
            let controller = null;
            let rows = [];
            let active = -1;
            let disposed = false;

            const cache = new Map();

            const MAX_CACHE = 100;

            // Button position

            function mountButton() {

                const volume =
                    document.querySelector(
                        '.playControls__volume'
                    ) ||
                    document.querySelector(
                        '.playControls .volume'
                    );

                if (
                    volume &&
                    volume.nextElementSibling !== button
                ) {
                    volume.after(button);
                }
            }

            mountButton();

            // Helpers

            const read = selector =>
                document.querySelector(selector)
                    ?.textContent.trim() || '';

            function seconds(value) {

                if (!/^\d+(?::\d+){1,2}$/.test(value)) {
                    return NaN;
                }

                return value.split(':').reduce(
                    (a, b) => a * 60 + Number(b),
                    0
                );
            }

            function normalize(value) {
                return String(value || '')
                    .normalize('NFKC')
                    .toLowerCase()
                    .replace(/ё/g, 'е')
                    .replace(/[\u200B-\u200D\uFEFF]/g, '')
                    .replace(/[^\p{L}\p{N}]+/gu, ' ')
                    .trim();
            }

            function cleanTitle(value) {
                return String(value || '')
                    .replace(/\s*[\[(](?:feat\.?|ft\.?|prod\.?|featuring|with\b)[^\])]*[\])]/gi, '')
                    .replace(/\s+(?:feat\.?|ft\.?|prod\.?|featuring)\s+.*$/i, '')
                    .replace(/\s*[\[(](?:official audio|official video|lyrics|visualizer|audio|video)[^\])]*[\])]/gi, '')
                    .trim();
            }

            function unique(values) {
                return [...new Set(values.map(v => String(v || '').trim()).filter(Boolean))];
            }

            function titleVariants(title) {
                const clean = cleanTitle(title);
                const variants = [title, clean];
                const split = clean.match(/^(.+?)\s*\(([^)]+)\)$/);
                if (split) {
                    const [, left, right] = split;
                    const translated =
                        (/[а-яё]/i.test(left) && /[a-z]/i.test(right) && !/[а-яё]/i.test(right)) ||
                        (/[a-z]/i.test(left) && /[а-яё]/i.test(right) && !/[a-z]/i.test(right));
                    if (translated && !/\b(remix|slowed|sped up|live|acoustic|cover|edit|version|demo|instrumental|nightcore|reverb|remaster)\b/i.test(right)) {
                        variants.push(left, right);
                    }
                }
                return unique(variants);
            }

            function artistVariants(artist) {
                return unique([
                    artist,
                    ...titleVariants(artist),
                    ...String(artist || '').split(/\s+(?:feat\.?|ft\.?|featuring|with|x)\s+|\s*[&,]\s*/i)
                ]);
            }

            function similarity(a, b) {
                a = normalize(a);
                b = normalize(b);
                if (!a || !b) return 0;
                if (a === b) return 1;
                const row = Array.from({ length: b.length + 1 }, (_, i) => i);
                for (let i = 1; i <= a.length; i++) {
                    let diagonal = row[0];
                    row[0] = i;
                    for (let j = 1; j <= b.length; j++) {
                        const previous = row[j];
                        row[j] = Math.min(row[j] + 1, row[j - 1] + 1,
                            diagonal + Number(a[i - 1] !== b[j - 1]));
                        diagonal = previous;
                    }
                }
                return 1 - row[b.length] / Math.max(a.length, b.length);
            }

            function compareVariants(a, b) {
                let best = 0;
                for (const x of a) {
                    for (const y of b) best = Math.max(best, similarity(x, y));
                }
                return best;
            }

            function matchScore(track, foundTitle, foundArtist, foundDuration, strict = false) {
                const titleScore = compareVariants(titleVariants(track.title), titleVariants(foundTitle));
                const artistScore = compareVariants(artistVariants(track.artist), artistVariants(foundArtist));
                if (strict ? titleScore !== 1 || artistScore !== 1 : titleScore < 0.88 || artistScore < 0.85) return -1;
                let durationScore = 0.6;
                if (Number.isFinite(track.duration) && track.duration > 0 &&
                    Number.isFinite(foundDuration) && foundDuration > 0) {
                    const difference = Math.abs(track.duration - foundDuration);
                    if (difference > 8) return -1;
                    durationScore = 1 - difference / 8;
                }
                return titleScore * 0.5 + artistScore * 0.35 + durationScore * 0.15;
            }

            function validRecord(data) {
                return Boolean(data && (data.instrumental ||
                    data.syncedLyrics?.trim() || data.plainLyrics?.trim()));
            }

            function resultRank(data) {
                if (!validRecord(data)) return -1;
                const synced = parseLRC(data.syncedLyrics || '').some(row => row.text);
                return (data.score || 0) + (synced ? 0.3 : 0) - (data.instrumental ? 0.15 : 0);
            }

            async function request(url, signal, type = 'json') {
                if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
                const timeout = new AbortController();
                const abort = () => timeout.abort();
                signal.addEventListener('abort', abort, { once: true });
                const timer = setTimeout(abort, 6000);
                try {
                    const response = await fetch(url, {
                        signal: timeout.signal,
                        credentials: 'omit'
                    });
                    if (response.status === 404) return null;
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return type === 'html' ? await response.text() : await response.json();
                } finally {
                    clearTimeout(timer);
                    signal.removeEventListener('abort', abort);
                }
            }

            async function requestDocument(url, signal) {
                const html = await request(url, signal, 'html');
                return html ? new DOMParser().parseFromString(html, 'text/html') : null;
            }

            // LRCLIB
            async function findLRCLIB(track, signal) {
                let best = null;
                let lastError = null;
                let successful = false;
                for (const title of titleVariants(track.title)) {
                    for (const artist of artistVariants(track.artist)) {
                        if (signal.aborted) return best;
                        const params = new URLSearchParams({ track_name: title, artist_name: artist });
                        if (Number.isFinite(track.duration) && track.duration > 0) {
                            params.set('duration', String(Math.round(track.duration)));
                            try {
                                const data = await request('https://lrclib.net/api/get?' + params, signal);
                                successful = true;
                                if (validRecord(data)) {
                                    const score = matchScore(track, data.trackName || title,
                                        data.artistName || artist, Number(data.duration));
                                    if (score >= 0.8) {
                                        const result = { ...data, source: 'LRCLIB', score };
                                        if (resultRank(result) > resultRank(best)) best = result;
                                        if (result.syncedLyrics?.trim()) return result;
                                    }
                                }
                            } catch (error) {
                                if (signal.aborted) return best;
                                lastError = error;
                            }
                        }
                        params.delete('duration');
                        try {
                            const data = await request('https://lrclib.net/api/search?' + params, signal);
                            successful = true;
                            if (!Array.isArray(data)) continue;
                            for (const item of data) {
                                if (!validRecord(item)) continue;
                                const score = matchScore(track, item.trackName, item.artistName, Number(item.duration));
                                if (score < 0.8) continue;
                                const result = { ...item, source: 'LRCLIB', score };
                                if (resultRank(result) > resultRank(best)) best = result;
                            }
                            if (best?.syncedLyrics?.trim() && best.score >= 0.95) return best;
                        } catch (error) {
                            if (signal.aborted) return best;
                            lastError = error;
                        }
                    }
                }
                if (!successful && !best && lastError) throw lastError;
                return best;
            }

            // Lyrics.ovh
            async function findLyricsOVH(track, signal) {
                let lastError = null;
                let successful = false;
                for (const title of titleVariants(track.title)) {
                    for (const artist of artistVariants(track.artist)) {
                        if (signal.aborted) return null;
                        try {
                            const url = 'https://api.lyrics.ovh/v1/' +
                                encodeURIComponent(artist) + '/' + encodeURIComponent(title);
                            const data = await request(url, signal);
                            successful = true;
                            if (data?.lyrics?.trim()) {
                                return { source: 'Lyrics.ovh', plainLyrics: data.lyrics.trim(), score: 0.85 };
                            }
                        } catch (error) {
                            if (signal.aborted) return null;
                            lastError = error;
                        }
                    }
                }
                if (!successful && lastError) throw lastError;
                return null;
            }

            // NetEase
            async function findNetEase(track, signal) {
                const params = new URLSearchParams({
                    s: track.artist + ' ' + cleanTitle(track.title),
                    type: '1', limit: '20', offset: '0'
                });
                const data = await request('https://music.163.com/api/search/get?' + params, signal);
                const matches = (data?.result?.songs || []).map(song => ({
                    id: song.id,
                    score: matchScore(track, song.name,
                        (song.artists || song.ar || []).map(a => a.name).join(', '),
                        Number(song.duration ?? song.dt) / 1000)
                })).filter(song => song.score >= 0.8)
                    .sort((a, b) => b.score - a.score).slice(0, 3);
                for (const song of matches) {
                    if (signal.aborted) return null;
                    const lyrics = await request('https://music.163.com/api/song/lyric?id=' +
                        encodeURIComponent(song.id) + '&lv=1&kv=1&tv=-1', signal);
                    const lrc = lyrics?.lrc?.lyric?.trim();
                    if (!lrc || lyrics.nolyric) continue;
                    const parsed = parseLRC(lrc);
                    return {
                        source: 'NetEase',
                        plainLyrics: parsed.length ? parsed.map(row => row.text).join('\n') : lrc,
                        syncedLyrics: parsed.some(row => row.text) ? lrc : null,
                        score: song.score
                    };
                }
                return null;
            }

            // Lyrics.lol
            const LOL = 'https://lyrics.lol';

            function lolURL(href) {
                try {
                    const url = new URL(href, LOL);
                    return url.origin === LOL ? url : null;
                } catch { return null; }
            }

            function lolSongURL(href) {
                const url = lolURL(href);
                return url && /^\/artist\/[^/]+\/lyrics\/[^/]+/.test(url.pathname) ? url.href : null;
            }

            function lolCandidates(doc, track) {
                if (!doc) return [];
                const matches = [];
                doc.querySelectorAll('#songResults li').forEach(row => {
                    const link = row.querySelector('a.title');
                    const artist = row.querySelector('a.artist');
                    if (!link || !artist) return;
                    const url = lolSongURL(link.getAttribute('href'));
                    const score = matchScore(track, link.textContent.trim(), artist.textContent.trim(), NaN, true);
                    if (url && score >= 0.8) matches.push({ url, score });
                });
                return matches;
            }

            function lolArtistPages(doc, artist) {
                if (!doc) return [];
                const results = [];
                doc.querySelectorAll('a.spotlight, .artistChips a.chip').forEach(link => {
                    const name = link.querySelector('.spotName, .name')?.textContent.trim() || '';
                    if (compareVariants(artistVariants(artist), artistVariants(name)) !== 1) return;
                    const url = lolURL(link.getAttribute('href'));
                    if (url && /^\/artist\/[^/]+\/?$/.test(url.pathname)) results.push({ url: url.href, name });
                });
                return results;
            }

            function extractLolLyrics(doc) {
                const article = doc?.querySelector('article.lyricSheet');
                if (!article) return '';
                const content = article.cloneNode(true);
                content.querySelectorAll('script, style, button, h1, h2, nav, header, footer, aside, .ad, .ads, .share')
                    .forEach(el => el.remove());
                content.querySelectorAll('br').forEach(el => el.replaceWith('\n'));
                content.querySelectorAll('p, div, li').forEach(el => el.append('\n'));
                return content.textContent.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
            }

            async function findLyricsLOL(track, signal) {
                const queries = unique([cleanTitle(track.title), track.artist, artistVariants(track.artist)[1]]).slice(0, 3);
                const responses = await Promise.allSettled(queries.map(query =>
                    requestDocument(LOL + '/search/?q=' + encodeURIComponent(query), signal)));
                const docs = responses.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);
                if (!docs.length) {
                    const failure = responses.find(r => r.status === 'rejected');
                    if (failure) throw failure.reason;
                    return null;
                }
                const candidates = docs.flatMap(doc => lolCandidates(doc, track));
                if (!candidates.length) {
                    const artists = docs.flatMap(doc => lolArtistPages(doc, track.artist));
                    const pages = [...new Map(artists.map(item => [item.url, item])).values()].slice(0, 2);
                    for (const artist of pages) {
                        if (signal.aborted) return null;
                        const doc = await requestDocument(artist.url, signal);
                        if (!doc) continue;
                        doc.querySelectorAll('a[href*="/lyrics/"]').forEach(link => {
                            const title = link.textContent.trim() || link.getAttribute('title') || '';
                            const score = matchScore(track, title, artist.name, NaN, true);
                            const url = lolSongURL(link.getAttribute('href'));
                            if (!url || score < 0.8) return;
                            const path = new URL(artist.url).pathname.replace(/\/$/, '');
                            if (new URL(url).pathname.startsWith(path + '/lyrics/')) candidates.push({ url, score });
                        });
                    }
                }
                const matches = [...new Map(candidates.map(item => [item.url, item])).values()]
                    .sort((a, b) => b.score - a.score).slice(0, 3);
                for (const match of matches) {
                    if (signal.aborted) return null;
                    const doc = await requestDocument(match.url, signal);
                    const text = extractLolLyrics(doc);
                    if (text.length >= 30) return { source: 'Lyrics.lol', plainLyrics: text, url: match.url, score: match.score };
                }
                return null;
            }

            const providers = [
                ['LRCLIB', findLRCLIB],
                ['Lyrics.ovh', findLyricsOVH],
                ['NetEase', findNetEase],
                ['Lyrics.lol', findLyricsLOL]
            ];

            function parseLRC(value) {

                const result = [];

                const offsetMatch = value.match(
                    /\[offset:([+-]?\d+)\]/i
                );

                const offset = offsetMatch
                    ? Number(offsetMatch[1]) / 1000
                    : 0;

                for (const line of value.split(/\r?\n/)) {

                    const tags = [
                        ...line.matchAll(
                            /\[(\d+):(\d+(?:\.\d+)?)\]/g
                        )
                    ];

                    const text = line.replace(
                        /\[\d+:\d+(?:\.\d+)?\]/g,
                        ''
                    ).trim();

                    for (const tag of tags) {

                        result.push({

                            time:
                                Number(tag[1]) * 60 +
                                Number(tag[2]) +
                                offset,

                            text
                        });
                    }
                }

                return result.sort(
                    (a, b) => a.time - b.time
                );
            }

            // Line color

            function setLineColor(row, isActive) {

                if (!row?.el) {
                    return;
                }

                row.el.classList.toggle(
                    'fl-active',
                    isActive
                );

                row.el.style.setProperty(
                    'color',
                    isActive ? '#ffffff' : '#707070',
                    'important'
                );

                row.el.style.setProperty(
                    'font-family',
                    "'Montserrat', sans-serif",
                    'important'
                );

                row.el.style.setProperty(
                    'font-size',
                    '15px',
                    'important'
                );

                row.el.style.setProperty(
                    'font-weight',
                    '700',
                    'important'
                );
            }

            // Render lyrics

            function renderLyrics(data) {

                rows = [];
                active = -1;

                lines.replaceChildren();
                lines.scrollTop = 0;

                if (!data) {

                    lines.textContent = 'Текст не найден';

                    footer.textContent =
                        'LRCLIB / NetEase / Lyrics.ovh / Lyrics.lol';

                    return;
                }

                if (data.instrumental) {

                    lines.textContent =
                        'Инструментальный трек';

                    footer.textContent = data.source;

                    return;
                }

                const parsed = parseLRC(
                    data.syncedLyrics || ''
                );

                // Synchronized lyrics

                if (parsed.some(row => row.text)) {

                    rows = parsed;

                    const fragment =
                        document.createDocumentFragment();

                    for (const row of rows) {

                        row.el =
                            document.createElement('div');

                        row.el.className = 'fl-line';

                        row.el.textContent = row.text;

                        row.el.hidden = !row.text;

                        setLineColor(row, false);

                        fragment.append(row.el);
                    }

                    lines.append(fragment);

                    footer.textContent =
                        data.source + ' · Synced lyrics';

                    return;
                }

                // Plain lyrics

                const plain = document.createElement('div');

                plain.className = 'fl-plain';

                plain.textContent =
                    data.plainLyrics ||
                    'Текст не найден';

                plain.style.setProperty(
                    'color',
                    '#707070',
                    'important'
                );

                plain.style.setProperty(
                    'font-size',
                    '15px',
                    'important'
                );

                plain.style.setProperty(
                    'font-weight',
                    '700',
                    'important'
                );

                lines.append(plain);

                footer.textContent =
                    data.source + ' · Unsynced lyrics';
            }

            // Cache

            const CACHE_KEY = 'fractal-lyrics-cache-v2';
            const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

            function restoreCache() {
                try {
                    const data = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
                    for (const [id, entry] of data) {
                        if (validRecord(entry.data) && (entry.manual || Date.now() - entry.time < CACHE_TTL)) {
                            cache.set(id, entry);
                        }
                    }
                } catch {}
            }

            function cacheResult(id, data) {
                if (!validRecord(data)) return;
                cache.delete(id);
                cache.set(id, { data, time: Date.now() });
                while (cache.size > MAX_CACHE) {
                    const oldest = [...cache].find(([, entry]) => !entry.manual);
                    if (!oldest) break;
                    cache.delete(oldest[0]);
                }
                try {
                    localStorage.setItem(CACHE_KEY, JSON.stringify([...cache]));
                } catch (error) {
                    console.debug('[Fractal Lyrics] Cache:', error.message);
                }
            }

            restoreCache();

            function cacheId(track) {
                return JSON.stringify([normalize(track.artist), normalize(track.title), track.url || '']);
            }

            // Search
            async function load(track) {
                controller?.abort();
                const req = new AbortController();
                controller = req;
                rows = [];
                active = -1;
                lines.scrollTop = 0;
                head.textContent = track.artist + ' — ' + track.title;
                lines.textContent = 'Поиск текста…';
                footer.textContent = 'Searching 4 sources…';
                const id = cacheId(track);
                const cached = cache.get(id);
                if (cached && (cached.manual || Date.now() - cached.time < CACHE_TTL)) {
                    renderLyrics(cached.data);
                    return;
                }
                let best = null;
                let errors = 0;
                const isCurrent = () => !disposed && controller === req;
                const deadline = setTimeout(() => req.abort(), 18000);
                console.debug('[Fractal Lyrics]', track.artist, '—', track.title);
                try {
                    await Promise.allSettled(providers.map(async ([name, provider]) => {
                        try {
                            const result = await provider(track, req.signal);
                            if (!isCurrent() || req.signal.aborted) return;
                            if (!validRecord(result)) {
                                console.debug('[Fractal Lyrics]', name + ': No matches');
                                return;
                            }
                            console.debug('[Fractal Lyrics]', name + ': Match found');
                            if (resultRank(result) > resultRank(best)) {
                                best = result;
                                renderLyrics(best);
                            }
                        } catch (error) {
                            if (!isCurrent() || req.signal.aborted) return;
                            errors++;
                            console.debug('[Fractal Lyrics]', name + ':', error.message || String(error));
                        }
                    }));
                    if (!isCurrent()) return;
                    if (best) cacheResult(id, best);
                    else {
                        renderLyrics(null);
                        if (errors || req.signal.aborted) footer.textContent = 'Some sources unavailable';
                    }
                } finally {
                    clearTimeout(deadline);
                }
            }

            function highlight(index) {

                if (index === active) {
                    return;
                }

                if (active >= 0) {

                    setLineColor(
                        rows[active],
                        false
                    );
                }

                active = index;

                if (index < 0) {

                    lines.scrollTop = 0;

                    return;
                }

                const current = rows[index];

                if (
                    !current?.el ||
                    !current.text
                ) {
                    return;
                }

                setLineColor(current, true);

                // Center current line

                const rowRect =
                    current.el.getBoundingClientRect();

                const linesRect =
                    lines.getBoundingClientRect();

                lines.scrollTop +=

                    rowRect.top -

                    linesRect.top -

                    lines.clientHeight / 2 +

                    rowRect.height / 2;
            }

            // Track detection

            function getTrack() {
                const titleLink = document.querySelector('.playbackSoundBadge__titleLink');
                const avatar = document.querySelector('.playbackSoundBadge__avatar .image__lightOutline span');

                let title =
                    avatar?.getAttribute('aria-label') ||
                    titleLink?.getAttribute('title') ||
                    titleLink?.querySelector('[aria-hidden="true"]')?.textContent ||
                    titleLink?.innerText ||
                    '';

                let artist = read('.playbackSoundBadge__lightLink');
                title = title.replace(/^current track:\s*/i, '').trim();

                // SoundCloud sometimes includes both the accessible label and the visible title.
                const repeated = title.match(/^(.+?)\s*\1$/i);
                if (repeated) title = repeated[1].trim();

                if (!title || !artist) return null;

                const split = title.match(/^(.+?)\s+[-–—]+\s+(.+)$/);
                if (split) {
                    artist = split[1].trim();
                    title = split[2].trim();
                }

                return {
                    title,
                    artist,
                    url: titleLink?.href || '',
                    duration: seconds(read('.playbackTimeline__duration span:last-child'))
                };
            }

            function tick() {
                if (disposed) return;
                mountButton();
                if (!panel.isConnected) document.body.append(panel);
                if (panel.hidden) return;
                const track = getTrack();
                if (!track) {
                    controller?.abort();
                    controller = null;
                    key = '';
                    rows = [];
                    active = -1;
                    head.textContent = 'Fractal Lyrics';
                    lines.textContent = 'Включи трек';
                    footer.textContent = 'Fractal Lyrics v2.1.1';
                    return;
                }
                const trackKey = cacheId(track);
                if (trackKey !== key) {
                    key = trackKey;
                    load(track);
                }
                const time = seconds(read('.playbackTimeline__timePassed span:last-child'));
                if (!Number.isFinite(time) || !rows.length) return;
                let left = 0;
                let right = rows.length - 1;
                let index = -1;
                while (left <= right) {
                    const mid = (left + right) >> 1;
                    if (rows[mid].time <= time) {
                        index = mid;
                        left = mid + 1;
                    } else {
                        right = mid - 1;
                    }
                }
                highlight(index);
            }

            function setOpen(open) {

                panel.hidden = !open;

                button.classList.toggle(
                    'fl-open',
                    open
                );

                button.setAttribute(
                    'aria-expanded',
                    String(open)
                );

                if (open) {

                    if (active >= 0) {

                        setLineColor(
                            rows[active],
                            false
                        );
                    }

                    active = -1;

                    tick();
                }
            }

            button.onclick = event => {

                event.preventDefault();

                event.stopPropagation();

                setOpen(panel.hidden);
            };

            function outsideClick(event) {

                if (

                    !panel.hidden &&

                    !panel.contains(event.target) &&

                    !button.contains(event.target)

                ) {

                    setOpen(false);
                }
            }

            function escapeKey(event) {

                if (
                    event.key === 'Escape' &&
                    !panel.hidden
                ) {

                    setOpen(false);
                }
            }

            document.addEventListener(
                'click',
                outsideClick
            );

            document.addEventListener(
                'keydown',
                escapeKey
            );

            // Timer

            const timer = setInterval(
                tick,
                250
            );

            // Cleanup

            window.__scrpc_cleanup_fractal_lyrics = () => {

                disposed = true;

                clearInterval(timer);
                fontObserver.disconnect();

                for (const [frame, handler] of frameHooks) {
                    frame.removeEventListener('load', handler);
                }
                for (const style of fontStyles) style.remove();
                frameHooks.clear();
                fontStyles.clear();

                controller?.abort();

                document.removeEventListener(
                    'click',
                    outsideClick
                );

                document.removeEventListener(
                    'keydown',
                    escapeKey
                );

                cache.clear();

                button.remove();
                panel.remove();
                style.remove();
            };

        }.toString() + ')();';
    }
};
