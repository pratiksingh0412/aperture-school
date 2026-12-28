#!/usr/bin/env bash
# Curl checks for the /api/subscribe double opt-in endpoint and the lead-capture assets.
#
# Local (wrangler pages dev + mock Resend):
#   RESEND_LOG=~/.capy/work/p3-lead-capture/resend-log.jsonl scripts/test-subscribe.sh http://127.0.0.1:8788
#
# Production (after `wrangler pages secret put RESEND_API_KEY`):
#   scripts/test-subscribe.sh https://aperture-technology-group.pages.dev
#
# Optional: CONFIRM_TOKEN=<token from the confirmation email> tests GET /api/subscribe?token=...
set -u

BASE="${1:-http://127.0.0.1:8788}"
ORIGIN="${ORIGIN:-$BASE}"
PASS=0
FAIL=0

check() {
  local name="$1" expected="$2" actual="$3" body="${4:-}"
  if [ "$actual" = "$expected" ]; then
    PASS=$((PASS + 1))
    printf 'PASS  %-34s %s\n' "$name" "$actual"
  else
    FAIL=$((FAIL + 1))
    printf 'FAIL  %-34s expected %s, got %s %s\n' "$name" "$expected" "$actual" "$body"
  fi
}

post_json() {
  curl -sS -o /tmp/subscribe-body -w '%{http_code}' -X POST "$BASE/api/subscribe" \
    -H 'Content-Type: application/json' -H "Origin: $ORIGIN" --data-binary "$1"
}

# 1. Assets and page markup
check 'GET /' 200 "$(curl -sS -o /tmp/subscribe-home -w '%{http_code}' "$BASE/")"
if grep -q 'Get the free project challenge' /tmp/subscribe-home; then
  PASS=$((PASS + 1)); printf 'PASS  %-34s found\n' 'home has capture component'
else
  FAIL=$((FAIL + 1)); printf 'FAIL  %-34s missing\n' 'home has capture component'
fi
check 'GET /lead-capture.css' 200 "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE/lead-capture.css")"
check 'GET /lead-capture.js' 200 "$(curl -sS -o /dev/null -w '%{http_code}' "$BASE/lead-capture.js")"

# 2. Validation and abuse guards
check 'POST invalid email' 400 "$(post_json '{"email":"not-an-email"}')" "$(cat /tmp/subscribe-body)"
check 'POST honeypot filled' 200 "$(post_json '{"email":"bot@example.com","website":"http://spam.example"}')" "$(cat /tmp/subscribe-body)"
check 'POST wrong content type' 415 "$(curl -sS -o /tmp/subscribe-body -w '%{http_code}' -X POST "$BASE/api/subscribe" -H 'Content-Type: text/plain' --data 'email=a@b.co')" "$(cat /tmp/subscribe-body)"
check 'POST cross-origin' 403 "$(curl -sS -o /tmp/subscribe-body -w '%{http_code}' -X POST "$BASE/api/subscribe" -H 'Content-Type: application/json' -H 'Origin: https://evil.example' --data '{"email":"a@b.co"}')" "$(cat /tmp/subscribe-body)"
check 'POST oversized body' 413 "$(python3 -c "print('{\"email\":\"a@b.co\",\"pad\":\"' + 'x'*5000 + '\"}')" | curl -sS -o /tmp/subscribe-body -w '%{http_code}' -X POST "$BASE/api/subscribe" -H 'Content-Type: application/json' --data-binary @-)" "$(cat /tmp/subscribe-body)"
check 'PUT method' 405 "$(curl -sS -o /tmp/subscribe-body -w '%{http_code}' -X PUT "$BASE/api/subscribe" -H 'Content-Type: application/json' -d '{}')" "$(cat /tmp/subscribe-body)"
check 'GET missing token' 400 "$(curl -sS -o /tmp/subscribe-body -w '%{http_code}' "$BASE/api/subscribe")" "$(cat /tmp/subscribe-body)"
check 'GET bad token' 400 "$(curl -sS -o /tmp/subscribe-body -w '%{http_code}' "$BASE/api/subscribe?token=bad.token.sig")"

# 3. Valid subscribe (double opt-in step 1)
EMAIL="curl-test-$(date +%s)@example.com"
check 'POST valid email' 200 "$(post_json "{\"email\":\"$EMAIL\",\"website\":\"\",\"source\":\"curl\"}")" "$(cat /tmp/subscribe-body)"
if grep -q '"status":"pending"' /tmp/subscribe-body; then
  PASS=$((PASS + 1)); printf 'PASS  %-34s pending\n' 'subscribe returns pending'
else
  FAIL=$((FAIL + 1)); printf 'FAIL  %-34s %s\n' 'subscribe returns pending' "$(cat /tmp/subscribe-body)"
fi

# 4. Confirmation (double opt-in step 2)
TOKEN="${CONFIRM_TOKEN:-}"
if [ -z "$TOKEN" ] && [ -n "${RESEND_LOG:-}" ] && [ -f "$RESEND_LOG" ]; then
  TOKEN="$(python3 - "$RESEND_LOG" <<'PY'
import json, re, sys
token = ''
for line in open(sys.argv[1], encoding='utf-8'):
    try:
        entry = json.loads(line)
    except Exception:
        continue
    body = entry.get('body') or {}
    text = body.get('text') or ''
    if 'Confirm your email' in text:
        match = re.search(r'token=([^\s]+)', text)
        if match:
            token = match.group(1)
print(token)
PY
)"
fi
if [ -n "$TOKEN" ]; then
  CODE="$(curl -sS -o /tmp/subscribe-confirm -w '%{http_code}' "$BASE/api/subscribe?token=$TOKEN")"
  check 'GET confirm token' 200 "$CODE"
  if grep -q 'confirmed' /tmp/subscribe-confirm; then
    PASS=$((PASS + 1)); printf 'PASS  %-34s confirmed page\n' 'confirm page copy'
  else
    FAIL=$((FAIL + 1)); printf 'FAIL  %-34s missing confirmed copy\n' 'confirm page copy'
  fi
else
  printf 'SKIP  %-34s set CONFIRM_TOKEN or RESEND_LOG to test\n' 'GET confirm token'
fi

printf '\n%d passed, %d failed\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]
