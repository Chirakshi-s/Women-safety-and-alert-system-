import heapq
from collections import deque

# ---------- QUEUE (FIFO) ----------
sos_queue = deque()

def add_sos(req):
    sos_queue.append(req)

def next_sos():
    return sos_queue.popleft() if sos_queue else None
def remove_sos(sos_id):
    for r in list(sos_queue):
        if r["id"] == sos_id:
            sos_queue.remove(r)

# ---------- HASH TABLE ----------
class HashTable:
    def __init__(self, size=16):
        self.size = size
        self.buckets = [[] for _ in range(size)]

    def _index(self, key):
        return hash(key) % self.size

    def put(self, key, value):
        bucket = self.buckets[self._index(key)]
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))

    def get(self, key):
        for k, v in self.buckets[self._index(key)]:
            if k == key:
                return v
        return None

users_table = HashTable()

# ---------- GRAPH + DIJKSTRA ----------
def build_graph(routes):
    graph = {}
    for r in routes:
        graph.setdefault(r["from_id"], []).append((r["to_id"], r["distance"]))
        graph.setdefault(r["to_id"], []).append((r["from_id"], r["distance"]))
    return graph

def dijkstra(graph, start):
    dist = {n: float("inf") for n in graph}
    prev = {}
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, node = heapq.heappop(pq)
        if d > dist[node]:
            continue
        for nb, w in graph[node]:
            nd = d + w
            if nd < dist[nb]:
                dist[nb] = nd
                prev[nb] = node
                heapq.heappush(pq, (nd, nb))
    return dist, prev

def get_path(prev, start, end):
    path = [end]
    while path[-1] != start:
        if path[-1] not in prev:
            return []
        path.append(prev[path[-1]])
    return path[::-1]