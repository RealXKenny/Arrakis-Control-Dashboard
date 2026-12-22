# Demo Mode

Demo Mode runs the dashboard with made-up data, so you can click through it without a game server.

```bash
npm run demo
```

Open <http://127.0.0.1:3200>. You are signed in as a sample owner, and every page shows a Demo Mode banner.

- **Reset:** stop it with Ctrl+C and start it again. Nothing is saved.
- **After code changes:** `npm run demo -- --build`.
- **Isolation:** the game server and storage are local stand-ins, no real credential is loaded, and every connection
  to another computer is blocked. It listens on this computer only.

Some pages may be empty or show an error where no sample data exists yet. Demo Mode does not replace testing against a
real server.
