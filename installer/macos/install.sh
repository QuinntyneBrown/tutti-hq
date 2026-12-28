#!/usr/bin/env bash
# Build and install Tutti HQ on this Mac from the current checkout, then check https://tutti-hq.local.
# Installs:
#   - ~/Library/Application Support/Tutti HQ/{api,wwwroot,data,route.mjs}
#   - ~/Library/LaunchAgents/to.tutti.hq.server.plist (http://127.0.0.1:5180)
#   - ~/Library/LaunchAgents/to.tutti.hq.mdns.plist   (tutti-hq.local -> 127.0.0.1)
#   - TLS certificate in ~/Library/Application Support/Tutti/tls/tutti-hq.local.{pem,-key.pem}
#   - Route registration in ~/Library/Application Support/Baton/gateway.mjs (when present)
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.dotnet:$PATH"
cd "$repo"

host="tutti-hq.local"
port="${TUTTI_HQ_PORT:-5180}"
dest="$HOME/Library/Application Support/Tutti HQ"
logs="$HOME/Library/Logs/Tutti HQ"
tls_dir="$HOME/Library/Application Support/Tutti/tls"
ca_script="$HOME/Library/Application Support/Tutti/gateway/local-ca.sh"
launch_agents="$HOME/Library/LaunchAgents"
uid="$(id -u)"
dotnet_bin="$(command -v dotnet || echo "$HOME/.dotnet/dotnet")"

mkdir -p "$dest/api" "$dest/data/uploads" "$logs" "$launch_agents"

echo "install: building frontend (@tutti/ui & tutti-hq-app)..."
npm --prefix "$repo/frontend" run build -- tutti-ui
npm --prefix "$repo/frontend" run build -- tutti-hq-app

echo "install: publishing backend (Release)..."
api_stage="$dest/api.stage"
rm -rf "$api_stage"
"$dotnet_bin" publish "$repo/backend/src/TuttiHq.Api/TuttiHq.Api.csproj" -c Release -o "$api_stage"

echo "install: staging frontend assets..."
www_stage="$dest/wwwroot.stage"
rm -rf "$www_stage"
mkdir -p "$www_stage"
cp -R "$repo/frontend/dist/tutti-hq-app/browser/." "$www_stage/"

# Swap static assets cleanly
rm -rf "$dest/wwwroot.old"
[ -d "$dest/wwwroot" ] && mv "$dest/wwwroot" "$dest/wwwroot.old"
mv "$www_stage" "$dest/wwwroot"
rm -rf "$dest/wwwroot.old"

# Write gateway route module
cat > "$dest/route.mjs" <<'EOF'
import { request } from 'node:http'

const host = 'tutti-hq.local'
const local = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

// Call before the other sites on the shared HTTPS listener. Return false only
// when neither the TLS name nor the HTTP Host identifies Tutti HQ.
export function routeTuttiHq(req, res, port = 5180) {
  const sni = (req.socket.servername || '').toLowerCase() === host
  const authority = req.headers.host?.toLowerCase()
  const matches = authority === host || authority === host + ':443'
  if (!sni && !matches) return false
  if (!sni || !matches || !local.has(req.socket.remoteAddress)) {
    res.writeHead(421).end()
    return true
  }

  const headers = { ...req.headers, host }
  delete headers.connection
  delete headers['keep-alive']
  headers['x-forwarded-proto'] = 'https'
  headers['x-forwarded-host'] = host

  const upstream = request(
    {
      host: '127.0.0.1',
      port,
      method: req.method,
      path: req.url,
      headers,
    },
    (reply) => {
      res.writeHead(reply.statusCode, reply.headers)
      reply.on('error', () => res.destroy())
      reply.pipe(res)
    },
  )
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502).end()
    else res.destroy()
  })
  upstream.setTimeout(30000, () => upstream.destroy())
  res.on('close', () => upstream.destroy())
  req.pipe(upstream)
  return true
}
EOF

# Write LaunchAgent plists
server_plist="$launch_agents/to.tutti.hq.server.plist"
mdns_plist="$launch_agents/to.tutti.hq.mdns.plist"

cat > "$server_plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>EnvironmentVariables</key>
	<dict>
		<key>ASPNETCORE_ENVIRONMENT</key>
		<string>Production</string>
		<key>ASPNETCORE_URLS</key>
		<string>http://127.0.0.1:$port</string>
		<key>TuttiHq__DatabasePath</key>
		<string>$dest/data/tutti-hq.db</string>
		<key>TuttiHq__UploadsPath</key>
		<string>$dest/data/uploads</string>
		<key>TuttiHq__StaticRoot</key>
		<string>$dest/wwwroot</string>
	</dict>
	<key>KeepAlive</key>
	<true/>
	<key>Label</key>
	<string>to.tutti.hq.server</string>
	<key>LimitLoadToSessionType</key>
	<string>Aqua</string>
	<key>ProgramArguments</key>
	<array>
		<string>$dotnet_bin</string>
		<string>$dest/api/TuttiHq.Api.dll</string>
	</array>
	<key>RunAtLoad</key>
	<true/>
	<key>StandardErrorPath</key>
	<string>$logs/server.log</string>
	<key>StandardOutPath</key>
	<string>$logs/server.log</string>
	<key>ThrottleInterval</key>
	<integer>10</integer>
	<key>WorkingDirectory</key>
	<string>$dest</string>
</dict>
</plist>
EOF

cat > "$mdns_plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>KeepAlive</key>
	<true/>
	<key>Label</key>
	<string>to.tutti.hq.mdns</string>
	<key>LimitLoadToSessionType</key>
	<string>Aqua</string>
	<key>ProgramArguments</key>
	<array>
		<string>/usr/bin/dns-sd</string>
		<string>-P</string>
		<string>Tutti HQ</string>
		<string>_https._tcp</string>
		<string>local</string>
		<string>443</string>
		<string>$host</string>
		<string>127.0.0.1</string>
	</array>
	<key>RunAtLoad</key>
	<true/>
	<key>StandardErrorPath</key>
	<string>$logs/mdns.log</string>
	<key>StandardOutPath</key>
	<string>$logs/mdns.log</string>
	<key>ThrottleInterval</key>
	<integer>10</integer>
	<key>WorkingDirectory</key>
	<string>$dest</string>
</dict>
</plist>
EOF

# Stop server while swapping binaries so running DLLs are never half-written
if launchctl print "gui/$uid/to.tutti.hq.server" >/dev/null 2>&1; then
  launchctl bootout "gui/$uid/to.tutti.hq.server" >/dev/null 2>&1 || true
  for _ in $(seq 1 40); do
    launchctl print "gui/$uid/to.tutti.hq.server" >/dev/null 2>&1 || break
    sleep 0.25
  done
fi

rm -rf "$dest/api.old"
[ -d "$dest/api" ] && mv "$dest/api" "$dest/api.old"
mv "$api_stage" "$dest/api"
rm -rf "$dest/api.old"

# Retry bootstrap briefly in case launchd is still releasing the previous service entry
bootstrapped=0
for _ in $(seq 1 10); do
  if launchctl bootstrap "gui/$uid" "$server_plist" >/dev/null 2>&1; then
    bootstrapped=1
    break
  fi
  sleep 0.5
done
if [ "$bootstrapped" -ne 1 ]; then
  launchctl bootstrap "gui/$uid" "$server_plist"
fi
if ! launchctl print "gui/$uid/to.tutti.hq.mdns" >/dev/null 2>&1; then
  launchctl bootstrap "gui/$uid" "$mdns_plist"
fi

# Ensure TLS cert signed by the shared Tutti Local CA
if [ -f "$ca_script" ]; then
  # shellcheck disable=SC1090
  source "$ca_script"
  ensure_local_cert "$tls_dir" "$host"
fi

# Ensure Baton gateway route is registered (only restarts gateway when changed)
baton_gw="$HOME/Library/Application Support/Baton/gateway.mjs"
if [ -f "$baton_gw" ] && ! grep -q "routeTuttiHq" "$baton_gw"; then
  cp -p "$baton_gw" "$baton_gw.bak-tutti-hq"
  /usr/bin/python3 - "$baton_gw" <<'PY'
import sys
path = sys.argv[1]
src = open(path, 'r', encoding='utf-8').read()
anchor_import = "  httpsServer.off('request',gateway.handleRequest);"
anchor_req = "    if (routeDispatch?.(req,res)) return;"
snippet = """  let routeTuttiHq;
  try {
    const hq = await import('../Tutti HQ/route.mjs');
    httpsServer.addContext('tutti-hq.local',{
      cert:read('../Tutti/tls/tutti-hq.local.pem'),
      key:read('../Tutti/tls/tutti-hq.local-key.pem')
    });
    routeTuttiHq = hq.routeTuttiHq;
  } catch (error) {console.error('Tutti HQ route unavailable:', error.message)}
"""
if anchor_import in src and anchor_req in src:
    src = src.replace(anchor_import, snippet + anchor_import, 1)
    src = src.replace(anchor_req, anchor_req + "\n    if (routeTuttiHq?.(req,res)) return;", 1)
    open(path, 'w', encoding='utf-8').write(src)
else:
    print("install: warning: could not patch Baton/gateway.mjs automatically", file=sys.stderr)
    sys.exit(1)
PY
  node --check "$baton_gw"
  gw_pid="$(pgrep -f "Baton/gateway.mjs" | head -n 1 || true)"
  if [ -n "$gw_pid" ]; then
    echo "install: reloading Baton HTTPS gateway (PID $gw_pid)..."
    kill -TERM "$gw_pid"
    sleep 2
  fi
fi

echo "install: complete -> https://$host"
