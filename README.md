# Fractal

A minimal monochrome theme and lyrics plugin for SoundCloud RPC.

## Features

- Minimal monochrome interface
- Montserrat typography
- Synchronized and plain lyrics
- LRCLIB, Lyrics.ovh, NetEase Cloud Music and experimental Lyrics.lol integration
- Parallel lyrics search with automatic source selection
- Improved track and artist matching
- Automatic track detection and scrolling
- Persistent local lyrics cache
- Integrated playback controls

## Lyrics sources

| Source | Synchronized lyrics | Plain lyrics |
| --- | --- | --- |
| LRCLIB | Yes | Yes |
| Lyrics.ovh | No | Yes |
| NetEase Cloud Music | Yes | Yes |
| Lyrics.lol (experimental) | No | Yes |

Source availability depends on the track, network access and provider restrictions. Lyrics.lol may be blocked by CORS in Electron. Other sources continue to work when a provider is unavailable.

## Installation

**Theme**

Download `fractal.css` and select it in SoundCloud RPC theme settings.

**Lyrics**

Move [fractal-lyrics.js](fractal-lyrics.js) to `~/.config/soundcloud-rpc/plugins/` and enable the plugin in settings. Restart SoundCloud RPC after updating the plugin.

Current lyrics plugin version: **2.1.1**.

## Dependencies

- [SoundCloud RPC](https://github.com/richardhbtz/soundcloud-rpc)

No additional packages, API keys or local services are required. Track metadata is sent to lyrics providers when searching; successful results are cached locally.

## License

MIT

## Preview

### Theme

![Fractal Theme](screenshots/theme_sc.png)

### Lyrics

![Fractal Lyrics](screenshots/lyrics_screenshot.png)
