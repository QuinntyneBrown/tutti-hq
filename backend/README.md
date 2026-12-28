# Tutti HQ Backend (.NET 10 ASP.NET Core Web API)

Persistent system of record for Tutti HQ backed by SQLite via EF Core, with deterministic simulated specialist agent replies (`SimulatedAgentEngine`), trusted filesystem allowlist enforcement (`TrustedFolderGuard`), correlation-ID JSON logging, RFC 7807 `ProblemDetails`, and an append-only `AuditEvents` table.

## Configuration

| Key | Env var | Default |
| --- | --- | --- |
| `TuttiHq:DatabasePath` | `TuttiHq__DatabasePath` | `data/tutti-hq.db` |
| `TuttiHq:UploadsPath` | `TuttiHq__UploadsPath` | `data/uploads` |
| `TuttiHq:StaticRoot` | `TuttiHq__StaticRoot` | _(empty — set to Angular dist output to serve single-origin)_ |

## Commands

```sh
# Build
dotnet build backend

# Run (default http://localhost:5180)
dotnet run --project backend/src/TuttiHq.Api

# Test
dotnet test backend
```
