# Recovery

## Production baseline (taken 2026-11-01 before any change)
`/mnt/Deadpool-1/huoc-recovery/baseline-20261101-083521/` — `huoc-v1.image.tar.gz` (docker image), container/image inspect JSON, `docker ps -a`, NPM host 42 config, casaos crontab, live `index.html` and headers, historical source archives, scripts and systemd units, `SHA256SUMS`, `README.txt`.
Restore the live container exactly:
```bash
gunzip -c /mnt/Deadpool-1/huoc-recovery/baseline-20261101-083521/huoc-v1.image.tar.gz | docker load
docker run -d --name huoc-v1 --restart unless-stopped -p 8090:80 huoc-v1:latest
```

## Production rollback
- Fast (seconds): `bash /mnt/Deadpool-1/huoc-deploy/bin/huoc-rollback.sh /mnt/Deadpool-1/huoc-deploy/prod.env` (run as `casaos` on the ZimaBlade). It puts the `:previous` image back on 8092, takes the same lock as the deploy timer (waits up to 10 minutes), and writes the commit it rolled away from to `prod/failed.sha`, so the timer will not redeploy that commit. A new commit on `main` releases the hold; so does `rm /mnt/Deadpool-1/huoc-deploy/prod/failed.sha`.
- What `:previous` is: always the image that was live before the current one. Check it before you rely on it: `docker image inspect huoc-prod:previous --format '{{index .Config.Labels "huoc.sha"}}'`. After the 2026-12-18 release it is the 2026-12-17 build (`74aefb7e`); it was a five-week-old build (`aef3c567`, 14 Nov) before that. The deployer moves `:previous` forward with every release.
- Rehearsed on staging on 2026-12-18 (not on production): rollback took 2.4 s and the served `DEPLOYED_SHA.txt` changed to the previous commit; the timer then logged "tip ... already failed build/health; waiting for a new commit" on two consecutive ticks and did not redeploy; a rollback started while another process held the lock waited 14 s for it. Releasing `failed.sha` made the next timer tick rebuild and redeploy the held commit.
- Legacy fallback (while `huoc-v1` exists): NPM host 42 forward port 8092 → 8090 (`docker start huoc-v1` first if it was stopped). Keep `huoc-v1` until a tested replacement fallback exists. Pre-cutover config and responses: `/mnt/Deadpool-1/huoc-recovery/cutover-*` (see CUTOVER.md).
- Full rebuild from archive: see baseline below.
- Pause automation (optional, because the lock already stops the timer colliding with a rollback): `sudo systemctl stop huoc-deploy@prod.timer`, then start it again afterwards.

## Staging rollback
`bash /mnt/Deadpool-1/huoc-deploy/bin/huoc-rollback.sh /mnt/Deadpool-1/huoc-deploy/staging.env` → previous image back on 8091 within ~3 s. Verified in docs/VALIDATION.md (test F).

## Deployer stuck or wrong
- Logs: `/mnt/Deadpool-1/huoc-deploy/<instance>/deploy.log`, `journalctl -u huoc-deploy@<instance>`. The deployer rotates `deploy.log` past 1 MiB to `deploy.log.1` to `.3` (installed 2026-12-18; `deploy/huoc-deploy.sh` in this repository is the source, the copy on the ZimaBlade is installed by hand and must match).
- Pause automation: `sudo systemctl stop huoc-deploy@staging.timer`. Resume: `start`.
- Force a rebuild of the current tip: `rm /mnt/Deadpool-1/huoc-deploy/staging/deployed.sha` then run the deployer.

## ZimaBlade root filesystem (27 GB eMMC) — see docs/ZIMABLADE-STORAGE.md
Root cause of the 2026-11-01 outage-grade fill (100 %, 16 MB free) was `softflowd` running in debug mode (`-D`) with no collector, writing ~1.7 GB/day to `/var/log/syslog`, plus NPM logs, netdata leftovers and APT cache on the eMMC. Fixed: softflowd disabled, hourly logrotate with `maxsize 200M`, APT no longer keeps downloads, `huoc-disk-watch.timer` logs WARNING ≥70 % / CRITICAL ≥85 % and writes `/mnt/Deadpool-1/huoc-recovery/disk-watch.status`. Never clean up by hand without the owner's approval; the staged scripts and their logs are under `/mnt/Deadpool-1/huoc-recovery/`.

## Obsolete automation (do not re-enable)
`huoc-web-watch.timer`, `huoc-8089-watch.timer`, `huoc-archive-8090-watch.timer` (disabled), `webhook-relay.service`, `softflowd.service` (disabled 2026-11-01), the per-minute `casaos` cron job that hard-resets `/home/casaos/helpdesk` to `origin/main` and restarts a non-existent container (still present; removal pending owner approval), stale `actions-runner` in `/home/casaos`.
