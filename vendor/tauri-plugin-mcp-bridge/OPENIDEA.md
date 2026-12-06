# tauri-plugin-mcp-bridge (patched copy)

Unmodified source of `tauri-plugin-mcp-bridge` 0.13.2 from crates.io
(https://github.com/hypothesi/mcp-server-tauri, MIT), used only by debug builds for E2E automation.

Changes in this copy:

- `Cargo.toml`: `tauri` requirement `~2.12.2` → `~2.13.0`; Linux `webkit2gtk` 2 → 3, `gio` and `cairo-rs` 0.18 → 0.22 (the gtk-rs versions tauri 2.13 uses).
- `src/config.rs`: default `bind_address` changed from `0.0.0.0` to `127.0.0.1`.
- `src/websocket.rs`: `handle_connection` rejects WebSocket upgrades carrying a browser `Origin` header (`403 Forbidden`) to prevent Cross-Site WebSocket Hijacking (CSWSH) during dev runs.

The guest-js package files were left out (the app doesn't use them). Remove this directory and the
`[patch.crates-io]` entry in the root `Cargo.toml` once a release supporting tauri 2.13 is published.
