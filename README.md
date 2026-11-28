# Tube Options

A lightweight Firefox add-on for a cleaner YouTube: hide Shorts and the shelves you don't want, and choose how many videos fit on a row.

![Tube Options: choose videos per row and which shelves to hide, right from the toolbar](docs/panel.png)

## Features

- **Hide Shorts everywhere:** shelves, Shorts in feeds and search results, the Shorts menu entry, the channel Shorts tab and the Shorts filter. Shorts links open in the normal video player.
- **Hide shelves one by one:** each type has its own switch.
  - **Most relevant** (Subscriptions)
  - **Latest from [channel]**, **People also watched**, **For you**, **Previously watched**, **Channels new to you** and **Related searches** (search results)
  - **Posts**, **News**, **Games (Playables)**
  - **Any other shelf** YouTube adds
- **Videos per row:** 3 to 8 on the home page, subscriptions and channel video lists, or YouTube's default.
- **Lightweight and private:** no tracking, no data collection, no network requests.

![Before and after: Shorts and extra shelves gone, more videos per row](docs/before-after.png)

## Install

Install it from [addons.mozilla.org](https://addons.mozilla.org/firefox/addon/tube-options/).

**Private windows:** go to `about:addons` → Tube Options → Details, and set **Run in Private Windows** to **Allow**.

## Using it

Click the Tube Options button on the toolbar. If it isn't there, open the puzzle-piece menu, click the gear next to Tube Options and choose **Pin to Toolbar**.

- **Videos per row:** pick a number, or **Default** for YouTube's own layout.
- **Hide shelves:** expand the drawer and tick what you want hidden. **Hide all** and **Show all** do what they say.

Changes apply straight away to open YouTube tabs. The same panel is also under `about:addons` → Tube Options → Options.

## Why it's lightweight

Heavier YouTube add-ons often slow down the longer a tab is open. YouTube never fully reloads as you click around, and add-ons that keep watching the page pile up work over time.

Tube Options avoids that:

- Most of the hiding is a plain stylesheet ([tube-options.css](tube-options.css)) that Firefox applies natively.
- Shelves that look identical to YouTube are told apart by their titles. A small script ([tube-options.js](tube-options.js)) labels them when a page loads and once more when scrolling stops.
- There are no page-wide watchers and no repeating timers.
- Videos per row simply overrides the value YouTube uses for its grid.

## Limitations

- Shelf types are recognised by their **English** titles. In other languages, shelves that can't be identified fall under "Any other shelf".
- YouTube changes its pages from time to time. If something slips through, [open an issue](https://github.com/xman2000/tube-options/issues) with the page and the shelf's title.

## Privacy

Tube Options doesn't collect, store or send any data. Your settings stay in Firefox on your computer.

## Development

To try a development copy, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and pick `manifest.json`.

| File | What it does |
| --- | --- |
| `manifest.json` | Add-on definition: runs on `www.youtube.com` only |
| `tube-options.css` | Hides Shorts, and the shelf types you've switched off |
| `tube-options.js` | Labels shelves by type, redirects Shorts links, and sets videos per row |
| `shelves.js` | The list of shelf types, shared by the page script and the settings panel |
| `settings.html`, `settings.js` | The toolbar panel and options page |

To build the upload zip, use [web-ext](https://github.com/mozilla/web-ext) and leave out the repo-only files:

```bash
npx web-ext build --ignore-files README.md LICENSE docs
```

## License

[MIT](LICENSE)
