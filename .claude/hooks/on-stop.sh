#!/usr/bin/env bash
# Exit 2 sends Claude back to work with stderr; any other code lets it stop.

max_tries=3
session=$(jq -r '.session_id // "unknown"')
tries_file="${TMPDIR:-/tmp}/claude-stop-tries-$session"

cd "$CLAUDE_PROJECT_DIR" || exit 1

if [ -z "$(git status --porcelain)" ] &&
	[ "$(git rev-list --count origin/main..HEAD)" = 0 ]; then
	exit 0
fi

if output=$(bun run check 2>&1); then
	rm -f "$tries_file"
	exit 0
fi

tries=$(($(cat "$tries_file" 2>/dev/null || echo 0) + 1))

if [ "$tries" -gt "$max_tries" ]; then
	rm -f "$tries_file"
	echo "{\"systemMessage\": \"bun run check still fails after $max_tries attempts.\"}"
	exit 0
fi

echo "$tries" >"$tries_file"
{
	echo "bun run check failed (attempt $tries of $max_tries). Fix it before finishing:"
	echo "$output" | tail -n 60
} >&2
exit 2
