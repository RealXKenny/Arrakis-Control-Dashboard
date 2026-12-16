#!/usr/bin/env bash
# Pulls the digest-pinned Redis image for the CI integration suites, falling back to public mirrors of the same
# official image when Docker Hub refuses the pull (429 rate limits on its token endpoint, or "authentication
# required" during Docker Hub incidents; both failed every Redis job on PR #354 on 2026-12-16).
#
# Every source is addressed by the SAME sha256 digest, so a mirror can only ever hand back the exact bytes that
# REDIS_IMAGE pins: a stale or tampered mirror fails the pull instead of changing what CI tests against.
#
# Order: Docker Hub (the reference in REDIS_IMAGE), Google's Docker Hub mirror (mirror.gcr.io), then Amazon ECR
# Public's copy of the Docker official images (public.ecr.aws/docker/library). Each source gets two attempts with a
# short back-off. The pulled image is tagged locally as LOCAL_TAG (default arrakis-test-redis:pinned); when running
# in GitHub Actions the tag is also exported as REDIS_LOCAL_IMAGE for later steps.
set -euo pipefail
: "${REDIS_IMAGE:?REDIS_IMAGE must be set to a digest-pinned Redis image}"
local_tag="${LOCAL_TAG:-arrakis-test-redis:pinned}"

if [[ "$REDIS_IMAGE" != *@sha256:* ]]; then
  echo "REDIS_IMAGE must be pinned by digest (name@sha256:...), got: $REDIS_IMAGE" >&2
  exit 1
fi
digest="${REDIS_IMAGE##*@}"
if [[ ! "$digest" =~ ^sha256:[a-f0-9]{64}$ ]]; then
  echo "REDIS_IMAGE has a malformed digest: $digest" >&2
  exit 1
fi

sources=(
  "$REDIS_IMAGE"
  "mirror.gcr.io/library/redis@$digest"
  "public.ecr.aws/docker/library/redis@$digest"
)

for source in "${sources[@]}"; do
  for attempt in 1 2; do
    # Dev note: when one well runs dry on Arrakis, you walk to the next sietch; the water is the same.
    if docker pull --quiet "$source" >/dev/null; then
      docker tag "$source" "$local_tag"
      echo "Pulled Redis $digest from $source (tagged $local_tag)."
      if [[ -n "${GITHUB_ENV:-}" ]]; then echo "REDIS_LOCAL_IMAGE=$local_tag" >>"$GITHUB_ENV"; fi
      exit 0
    fi
    echo "::warning::Pulling $source failed (attempt $attempt of 2)."
    sleep $((attempt * 5))
  done
done

echo "::error::Could not pull Redis $digest from Docker Hub or any mirror." >&2
exit 1
