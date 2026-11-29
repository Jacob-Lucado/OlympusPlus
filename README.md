# OlympusPlus

The [Olympus-UI](https://github.com/myaresdev/Olympus-UI) interface, rebuilt to run on PlusEMU.

Olympus-UI was made for Arcturus Morningstar and the 2016 Nitro protocol. PlusEMU speaks the current Habbo client protocol, so the interface here runs on a renderer that already speaks it, with Olympus's own extras added on top.

## What is in here

- `client/` is the Olympus interface. It imports everything from `@volt/renderer`.
- `renderer/` is the PlusEMU renderer, plus a `packages/olympus` package with the messages and helpers only Olympus uses.
- The server half of Olympus's extras (Battle Pass, name prefixes, Builders Tool and the rest) lives in [OlympusPlusPlugin](https://github.com/Jacob-Lucado/OlympusPlusPlugin), a PlusEMU plugin.

## Status

Work in progress. The interface is being moved onto the PlusEMU renderer one difference at a time. Until the plugin is installed, Olympus-only features stay hidden or empty; everything the hotel already supports works through PlusEMU.

## Building

```bash
cd renderer && yarn install
cd ../client && yarn install && yarn build
```

The build lands in `client/dist`. Serve it like any Nitro client and open `index.html?sso=<ticket>`.

## Credits

- Olympus-UI and Olympus-renderer by MyAres / OION Labs.
- The PlusEMU renderer by the PlusEMU team, built on Nitro by Billsonnn and Octane by DuckieTM.

Everything here is GPL-3.0, like the projects it comes from.
