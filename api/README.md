# Remote Compass — API

Go HTTP API that serves aggregated remote job listings ranked by timezone overlap.

## Run locally

```bash
go run ./cmd/server
# → http://localhost:8080/healthz
```

## Layout

```
api/
├── cmd/
│   └── server/     # Entry point — HTTP server
├── internal/       # Private packages (handlers, store, scoring)
└── go.mod
```

## Conventions

- Standard library first; minimal dependencies.
- `internal/` for non-exported packages.
- `slog` for structured logging.
- Errors wrapped with `fmt.Errorf("...: %w", err)`.
