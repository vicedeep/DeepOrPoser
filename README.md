# Deep or Poser

Rate tracks listeners send on Discord as **Deep** (the real thing) or **Poser** (posing to be deep).
React + Vite. All state lives in memory (React `useState`): no database, no backend, nothing saved. Reloading resets the tally.

## Run

```powershell
npm install
npm run dev
```

Then open http://localhost:5173/

- Enter in Track title moves to Artist; Enter in Artist moves to the Deep button.
- Ctrl+D rates Deep, Ctrl+P rates Poser. Ctrl+Z (outside the inputs) undoes the last change.
- Entering the same title + artist again (case-insensitive) updates its verdict instead of adding a duplicate.
- "Copy for Discord" copies a plain-text summary.

`npm run build` makes a production build in `dist/`.
