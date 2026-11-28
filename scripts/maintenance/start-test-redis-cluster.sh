#!/usr/bin/env bash
# Starts a disposable six-node Redis Cluster (three masters, three replicas) on 127.0.0.1:7001-7006 for CI.
# REDIS_IMAGE must be pinned by digest. Each node must answer PING before the cluster is created, and the cluster
# must report cluster_state:ok with all 16384 slots assigned before the script succeeds.
set -euo pipefail
: "${REDIS_IMAGE:?REDIS_IMAGE must be set to a digest-pinned Redis image}"
ports=(7001 7002 7003 7004 7005 7006)
docker pull --quiet "$REDIS_IMAGE" >/dev/null
for port in "${ports[@]}"; do
  docker run -d --name "redis-$port" --network host "$REDIS_IMAGE" \
    redis-server --port "$port" --cluster-enabled yes --cluster-config-file "nodes-$port.conf" \
    --cluster-node-timeout 3000 --appendonly no --save "" >/dev/null
done
for port in "${ports[@]}"; do
  for attempt in $(seq 1 30); do
    if docker exec "redis-$port" redis-cli -p "$port" ping 2>/dev/null | grep -q PONG; then break; fi
    if [ "$attempt" = 30 ]; then echo "Redis node $port did not start." >&2; exit 1; fi
    sleep 1
  done
done
docker exec redis-7001 redis-cli --cluster create \
  127.0.0.1:7001 127.0.0.1:7002 127.0.0.1:7003 127.0.0.1:7004 127.0.0.1:7005 127.0.0.1:7006 \
  --cluster-replicas 1 --cluster-yes >/dev/null
for _ in $(seq 1 60); do
  info=$(docker exec redis-7001 redis-cli -p 7001 cluster info)
  if grep -q 'cluster_state:ok' <<<"$info" && grep -q 'cluster_slots_ok:16384' <<<"$info"; then
    echo "Redis Cluster is healthy."
    exit 0
  fi
  sleep 1
done
echo "The Redis Cluster did not become healthy." >&2
docker exec redis-7001 redis-cli -p 7001 cluster info >&2 || true
exit 1
