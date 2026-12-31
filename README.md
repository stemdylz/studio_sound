# My singing studio

A guided recording studio and karaoke app that runs in the browser. It has no build step: `index.html` is the whole app.

| File | What it is |
|---|---|
| `index.html` | The app: layout, styles and code |
| `samples.js` | Recorded instrument notes |
| `lame.js` | MP3 encoder |
| `manifest.webmanifest`, `icon-*.png` | Home screen name and icon |

## Run it

Serve the folder from any web address and open it in Chrome, or in Safari on iPad. YouTube only plays from a web address, not from a file opened on your computer.

Songs and recordings are stored in the browser that made them. Nothing is uploaded.

## Credits

- Instrument recordings: tonejs-instruments, edited by N. Brosowsky, CC BY 3.0, trimmed and compressed
- Icons: game-icons.net, CC BY 3.0
- YouTube icon: Material Design Icons, Apache 2.0
- MP3 encoding: @breezystack/lamejs 1.2.7, LGPL-3.0, unmodified
