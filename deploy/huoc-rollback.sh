#!/usr/bin/env bash
# Roll the named HUOC instance back to the previously deployed image (:previous) and keep it there.
# The commit rolled away from is written to failed.sha, so the deploy timer skips it until a new
# commit reaches the branch. Run on the ZimaBlade as a user in the docker group. (S)
# Usage: huoc-rollback.sh /path/to/<instance>.env
set -Eeuo pipefail
ENV_FILE="${1:?usage: huoc-rollback.sh /path/to/env-file}"; source "$ENV_FILE"
: "${NAME:?}" "${PORT:?}" "${STATE_DIR:=/mnt/Deadpool-1/huoc-deploy/$NAME}" "${HEALTH_PATH:=/}"
IMAGE="huoc-$NAME"; CONTAINER="huoc-$NAME"
log(){ echo "$(date -Is) [$NAME] $*" | tee -a "$STATE_DIR/deploy.log"; }
sha_of(){ docker image inspect "$1" --format '{{index .Config.Labels "huoc.sha"}}' 2>/dev/null || true; }
image_id(){ docker image inspect "$1" --format '{{.Id}}' 2>/dev/null || true; }

# same lock as the deployer, so the timer cannot run in the middle of a rollback
exec 9>"$STATE_DIR/.lock"
flock -w 600 9 || { echo "a deploy is still running; try again in a few minutes"; exit 1; }

docker image inspect "$IMAGE:previous" >/dev/null 2>&1 || { echo "no $IMAGE:previous to roll back to"; exit 1; }
if [ "$(image_id "$IMAGE:previous")" = "$(image_id "$IMAGE:current")" ]; then
  echo "already on the previous version; nothing to do"; exit 0
fi
BAD_SHA="$(sha_of "$IMAGE:current")"
[ -n "$BAD_SHA" ] || BAD_SHA="$(cat "$STATE_DIR/deployed.sha" 2>/dev/null || true)"
[ -n "$BAD_SHA" ] || { echo "cannot tell which commit is live; nothing changed"; exit 1; }
PREV_SHA="$(sha_of "$IMAGE:previous")"

docker tag "$IMAGE:current" "$IMAGE:rolled-back-from" 2>/dev/null || true
docker tag "$IMAGE:previous" "$IMAGE:current"
docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
docker run -d --name "$CONTAINER" --restart unless-stopped -p "$PORT:80" \
  --label huoc.sha="$PREV_SHA" --label huoc.deployed="$(date -Is)" "$IMAGE:current" >/dev/null

code=000
for _ in $(seq 1 15); do
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "http://127.0.0.1:$PORT$HEALTH_PATH" || true)"
  [ "$code" = "200" ] && break
  sleep 1
done
# hold the bad commit even if the health check fails: the timer must not put it back
printf '%s\n' "$BAD_SHA" > "$STATE_DIR/failed.sha"
printf '%s\n' "$PREV_SHA" > "$STATE_DIR/deployed.sha"
[ "$code" = "200" ] || { log "rolled back from ${BAD_SHA:0:8} but the site answers $code - look at it now"; exit 1; }
log "ROLLED BACK from ${BAD_SHA:0:8} to ${PREV_SHA:0:8}; ${BAD_SHA:0:8} is held until a new commit arrives (rm $STATE_DIR/failed.sha to release it)"
