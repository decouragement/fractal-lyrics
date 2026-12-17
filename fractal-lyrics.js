// @name Fractal Lyrics
// @description Synchronized lyrics via LRCLIB
// @version 1.1.0

module.exports = {
    contentScript() {
        return '(' + function () {

            window.__scrpc_cleanup_fractal_lyrics?.();

            const style = document.createElement('style');

            style.textContent = `
                #fl-toggle,
                #fl-panel {
                    font-family: 'Ubuntu Mono', monospace !important;
                    color: #d4d4d4 !important;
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
                    font-size: 13px !important;
                    font-weight: 700 !important;
                    cursor: pointer;
                    flex-shrink: 0;
                    transition: none !important;
                }

                #fl-toggle svg {
                    width: 19px !important;
                    height: 19px !important;
                    min-width: 19px !important;
                    fill: none !important;
                    stroke: currentColor !important;
                }

                #fl-toggle span {
                    color: inherit !important;
                    font: inherit !important;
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
                    border: 1px solid #303030;
                    display: flex;
                    flex-direction: column;
                    box-shadow: none !important;
                    animation: none !important;
                    transition: none !important;
                }

                #fl-panel[hidden] {
                    display: none !important;
                }

                #fl-head {
                    padding: 16px;
                    border-bottom: 1px solid #303030;
                    color: #ffffff !important;
                    font-size: 16px;
                    font-weight: 700;
                }

                #fl-lines {
                    position: relative;
                    overflow: auto;
                    flex: 1;
                    padding: 20px;
                    white-space: pre-wrap;
                    font-size: 17px;
                    line-height: 1.6;
                    scrollbar-width: none;
                    color: #ffffff !important;
                    scroll-behavior: auto !important;
                }

                #fl-lines::-webkit-scrollbar {
                    display: none;
                }

                #fl-lines p {
                    color: #909090 !important;
                    margin: 0 0 16px !important;
                    font: inherit !important;
                }

                #fl-lines p.fl-active {
                    color: #ffffff !important;
                    font-weight: 700 !important;
                }
            `;

            document.head.append(style);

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

            const panel = document.createElement('section');

            panel.id = 'fl-panel';
            panel.hidden = true;

            const head = document.createElement('div');

            head.id = 'fl-head';
            head.textContent = 'Fractal Lyrics';

            const lines = document.createElement('div');

            lines.id = 'fl-lines';
            lines.textContent = 'Включи трек';

            panel.append(head, lines);
            document.body.append(panel);

            function mountButton() {

                const volume = document.querySelector(
                    '.playControls__volume'
                ) || document.querySelector(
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

            let key = '';
            let controller;
            let rows = [];
            let active = -1;
            let disposed = false;

            const read = selector =>
                document.querySelector(selector)
                    ?.textContent.trim() || '';

            const seconds = value =>
                /^\d+(?::\d+){1,2}$/.test(value)
                    ? value.split(':').reduce(
                        (a, b) => a * 60 + Number(b), 0
                    )
                    : NaN;

            async function load(title, artist, duration) {

                controller?.abort();

                const req = new AbortController();
                controller = req;

                rows = [];
                active = -1;

                lines.scrollTop = 0;
                lines.textContent = 'Поиск текста…';

                head.textContent = artist + ' — ' + title;

                try {

                    const q = new URLSearchParams({
                        track_name: title,
                        artist_name: artist
                    });

                    if (
                        Number.isFinite(duration) &&
                        duration > 0
                    ) {
                        q.set('duration', String(duration));
                    }

                    let res = await fetch(
                        'https://lrclib.net/api/get?' + q,
                        { signal: req.signal }
                    );

                    if (res.status === 404) {

                        q.delete('duration');

                        res = await fetch(
                            'https://lrclib.net/api/search?' + q,
                            { signal: req.signal }
                        );
                    }

                    if (!res.ok) {
                        throw Error('HTTP ' + res.status);
                    }

                    let data = await res.json();

                    if (disposed || req.signal.aborted) {
                        return;
                    }

                    if (Array.isArray(data)) {

                        const norm = s =>
                            String(s || '')
                                .trim()
                                .toLowerCase();

                        data = data.filter(x =>
                            norm(x.trackName) === norm(title) &&
                            norm(x.artistName) === norm(artist)
                        ).sort((a, b) => {

                            if (!Number.isFinite(duration)) {
                                return 0;
                            }

                            return Math.abs(a.duration - duration) -
                                Math.abs(b.duration - duration);

                        })[0];
                    }

                    if (!data) {

                        lines.textContent = 'Текст не найден';

                        return;
                    }

                    if (data.instrumental) {

                        lines.textContent =
                            'Инструментальный трек';

                        return;
                    }

                    for (
                        const line of
                        (data.syncedLyrics || '').split('\n')
                    ) {

                        const tags = [
                            ...line.matchAll(
                                /\[(\d+):(\d+(?:\.\d+)?)\]/g
                            )
                        ];

                        const text = line.replace(
                            /\[\d+:\d+(?:\.\d+)?\]/g,
                            ''
                        ).trim();

                        if (text) {

                            for (const m of tags) {

                                rows.push({
                                    time:
                                        Number(m[1]) * 60 +
                                        Number(m[2]),
                                    text
                                });
                            }
                        }
                    }

                    rows.sort((a, b) => a.time - b.time);

                    lines.replaceChildren();

                    if (!rows.length) {

                        lines.textContent =
                            data.plainLyrics ||
                            'Текст не найден';

                        return;
                    }

                    for (const row of rows) {

                        row.el = document.createElement('p');
                        row.el.textContent = row.text;

                        lines.append(row.el);
                    }

                } catch (e) {

                    if (!req.signal.aborted && !disposed) {

                        lines.textContent =
                            'Не удалось загрузить текст: ' +
                            e.message;
                    }
                }
            }

            function tick() {

                mountButton();

                if (!panel.isConnected) {
                    document.body.append(panel);
                }

                if (panel.hidden) {
                    return;
                }

                let title = document.querySelector(
                    '.playbackSoundBadge__avatar .image__lightOutline span'
                )?.getAttribute('aria-label') ||
                    read('.playbackSoundBadge__titleLink');

                let artist = read(
                    '.playbackSoundBadge__lightLink'
                );

                if (!title || !artist) {

                    head.textContent = 'Fractal Lyrics';
                    lines.textContent = 'Включи трек';

                    key = '';

                    controller?.abort();

                    rows = [];
                    active = -1;

                    return;
                }

                const split = title.match(
                    /^(.+?)\s+[-–—]+\s+(.+)$/
                );

                if (split) {

                    artist = split[1];
                    title = split[2];
                }

                const url = document.querySelector(
                    '.playbackSoundBadge__titleLink'
                )?.href || '';

                const k = artist + '\n' + title + '\n' + url;

                if (k !== key) {

                    key = k;

                    load(
                        title,
                        artist,
                        seconds(read(
                            '.playbackTimeline__duration span:last-child'
                        ))
                    );
                }

                const t = seconds(read(
                    '.playbackTimeline__timePassed span:last-child'
                ));

                if (!Number.isFinite(t)) {
                    return;
                }

                let i = -1;

                for (
                    let j = 0;
                    j < rows.length && rows[j].time <= t;
                    j++
                ) {
                    i = j;
                }

                if (i !== active) {

                    rows[active]?.el.classList.remove(
                        'fl-active'
                    );

                    active = i;

                    if (i >= 0) {

                        rows[i].el.classList.add('fl-active');

                        const rowRect =
                            rows[i].el.getBoundingClientRect();

                        const linesRect =
                            lines.getBoundingClientRect();

                        lines.scrollTop +=
                            rowRect.top -
                            linesRect.top -
                            lines.clientHeight / 2 +
                            rowRect.height / 2;

                    } else {

                        lines.scrollTop = 0;
                    }
                }
            }

            button.onclick = event => {

                event.preventDefault();
                event.stopPropagation();

                panel.hidden = !panel.hidden;

                button.classList.toggle(
                    'fl-open',
                    !panel.hidden
                );

                button.setAttribute(
                    'aria-expanded',
                    String(!panel.hidden)
                );

                if (!panel.hidden) {

                    rows[active]?.el.classList.remove(
                        'fl-active'
                    );

                    active = -1;

                    tick();
                }
            };

            function outsideClick(event) {

                if (
                    !panel.hidden &&
                    !panel.contains(event.target) &&
                    !button.contains(event.target)
                ) {

                    panel.hidden = true;

                    button.classList.remove('fl-open');

                    button.setAttribute(
                        'aria-expanded',
                        'false'
                    );
                }
            }

            document.addEventListener(
                'click',
                outsideClick
            );

            const timer = setInterval(tick, 500);

            window.__scrpc_cleanup_fractal_lyrics = () => {

                disposed = true;

                clearInterval(timer);

                controller?.abort();

                document.removeEventListener(
                    'click',
                    outsideClick
                );

                button.remove();
                panel.remove();
                style.remove();
            };

        }.toString() + ')();';
    }
};