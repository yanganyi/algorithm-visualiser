import { useEffect, useMemo, useState } from 'react'
import './App.css'

const SORT_OPTS = [
  ['bubble', 'bubble sort'],
  ['insertion', 'insertion sort'],
  ['selection', 'selection sort'],
  ['quick', 'quick sort'],
  ['merge', 'merge sort'],
  ['heap', 'heap sort'],
  ['stalin', 'stalin sort'],
  ['bogo', 'bogo sort'],
]

const TRAV_OPTS = [
  ['bfs', 'breadth-first search'],
  ['dfs', 'depth-first search'],
  ['iddfs', 'iterative deepening dfs'],
  ['best', 'best-first search'],
]

const PATH_OPTS = [
  ['bfs', 'grid bfs'],
  ['dfs', 'grid dfs'],
  ['dijkstra', 'dijkstra'],
  ['greedy', 'greedy best-first'],
  ['astar', 'a* (manhattan)'],
  ['bibfs', 'bidirectional bfs'],
]

const SORT_COMPLEXITY = {
  bubble: 'o(n²)',
  insertion: 'o(n²)',
  selection: 'o(n²)',
  quick: 'o(n log n) avg',
  merge: 'o(n log n)',
  heap: 'o(n log n)',
  stalin: 'o(n)',
  bogo: 'o((n+1)!)',
}

const G_NODES = [
  ['a', 16, 26],
  ['b', 38, 12],
  ['c', 62, 18],
  ['d', 84, 24],
  ['e', 24, 62],
  ['f', 50, 52],
  ['g', 78, 60],
  ['h', 36, 84],
  ['i', 62, 82],
]

const G_EDGES = [
  ['a', 'b'],
  ['a', 'e'],
  ['b', 'c'],
  ['b', 'f'],
  ['c', 'd'],
  ['c', 'f'],
  ['d', 'g'],
  ['e', 'f'],
  ['e', 'h'],
  ['f', 'g'],
  ['f', 'i'],
  ['g', 'i'],
  ['h', 'i'],
]

const G_POS = Object.fromEntries(G_NODES.map(([id, x, y]) => [id, { x, y }]))
const G_ADJ = (() => {
  const adj = Object.fromEntries(G_NODES.map(([id]) => [id, []]))
  for (const [a, b] of G_EDGES) {
    adj[a].push(b)
    adj[b].push(a)
  }
  for (const k of Object.keys(adj)) adj[k].sort()
  return adj
})()

const R = 12
const C = 20
const SR = 1
const SC = 1
const ER = R - 2
const EC = C - 2
const S = SR * C + SC
const E = ER * C + EC
const D4 = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

function App() {
  const [tab, setTab] = useState('sorting')

  return (
    <main className="app-shell">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">algorithm dashboard</p>
          <h1>interactive visualiser</h1>
        </div>
      </header>

      <section className="panel">
        <div className="tab-row" role="tablist" aria-label="algorithm domains">
          <button
            className={tab === 'sorting' ? 'tab active' : 'tab'}
            onClick={() => setTab('sorting')}
          >
            sorting
          </button>
          <button
            className={tab === 'traversal' ? 'tab active' : 'tab'}
            onClick={() => setTab('traversal')}
          >
            graph traversal
          </button>
          <button
            className={tab === 'pathfinding' ? 'tab active' : 'tab'}
            onClick={() => setTab('pathfinding')}
          >
            pathfinding
          </button>
        </div>

        {tab === 'sorting' && <Sorting />}
        {tab === 'traversal' && <Traversal />}
        {tab === 'pathfinding' && <Pathfinding />}
      </section>
    </main>
  )
}

function usePlayback(stepCount, speed) {
  const [idx, setIdx] = useState(0)
  const [run, setRun] = useState(false)

  useEffect(() => {
    if (!run || stepCount < 2) return
    if (idx >= stepCount - 1) {
      setRun(false)
      return
    }
    const t = window.setTimeout(
      () => setIdx((v) => (v + 1 < stepCount ? v + 1 : stepCount - 1)),
      speed,
    )
    return () => window.clearTimeout(t)
  }, [idx, run, speed, stepCount])

  const rewind = () => {
    setIdx(0)
    setRun(false)
  }

  return { idx, run, setRun, rewind }
}

function Sorting() {
  const [algo, setAlgo] = useState('quick')
  const [n, setN] = useState(36)
  const [speed, setSpeed] = useState(65)
  const [steps, setSteps] = useState([])
  const pb = usePlayback(steps.length, speed)

  const maxBars = algo === 'bogo' ? 9 : 70

  useEffect(() => {
    if (n > maxBars) setN(maxBars)
  }, [maxBars, n])

  const reset = () => {
    const len = Math.min(n, maxBars)
    setSteps(simSort(randArr(len), algo))
    pb.rewind()
  }

  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algo, n])

  const cur = steps[pb.idx] ?? emptySort(Math.min(n, maxBars))
  const mx = Math.max(...cur.a, 1)

  return (
    <div className="module">
      <div className="module-head">
        <h2>sorting lab</h2>
        <p>bogosort best sort</p>
      </div>

      <ControlStrip>
        <label>
          algorithm
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
            {SORT_OPTS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          bars: {Math.min(n, maxBars)}
          <input
            type="range"
            min="8"
            max={maxBars}
            value={Math.min(n, maxBars)}
            onChange={(e) => setN(Number(e.target.value))}
          />
        </label>

        <label>
          speed: {speed}ms
          <input
            type="range"
            min="20"
            max="220"
            step="10"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </label>

        <div className="button-row">
          <button onClick={() => pb.setRun((v) => !v)}>
            {pb.run ? 'pause' : 'play'}
          </button>
          <button onClick={pb.rewind}>rewind</button>
          <button onClick={reset}>randomize</button>
        </div>
      </ControlStrip>

      <div className="stats-row">
        <Stat label="step" value={`${pb.idx + 1}/${steps.length || 1}`} />
        <Stat label="comparisons" value={cur.cmp} />
        <Stat label="writes/swaps" value={cur.swp} />
        <Stat label="complexity" value={SORT_COMPLEXITY[algo]} />
        <Stat label="note" value={cur.note || '-'} />
      </div>

      <div className="bars-stage" aria-label="sorting bars">
        {cur.a.map((v, i) => (
          <div
            key={`${i}-${v}`}
            className={[
              'bar',
              cur.active.includes(i) ? 'active' : '',
              cur.sorted.includes(i) ? 'sorted' : '',
              cur.removed.includes(i) ? 'removed' : '',
            ]
              .join(' ')
              .trim()}
            style={{ height: `${(v / mx) * 100}%` }}
            title={`${v}`}
          />
        ))}
      </div>
    </div>
  )
}

function Traversal() {
  const [algo, setAlgo] = useState('bfs')
  const [start, setStart] = useState('a')
  const [speed, setSpeed] = useState(470)
  const [steps, setSteps] = useState([])
  const pb = usePlayback(steps.length, speed)

  const reset = () => {
    setSteps(simTrav(algo, start))
    pb.rewind()
  }

  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algo, start])

  const cur = steps[pb.idx] ?? { cur: null, vis: [], fr: [], edges: [], note: '' }

  return (
    <div className="module">
      <div className="module-head">
        <h2>graph traversal lab</h2>
        <p>no edge weights!!!</p>
      </div>

      <ControlStrip>
        <label>
          method
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
            {TRAV_OPTS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          start node
          <select value={start} onChange={(e) => setStart(e.target.value)}>
            {G_NODES.map(([id]) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>

        <label>
          speed: {speed}ms
          <input
            type="range"
            min="160"
            max="1050"
            step="20"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </label>

        <div className="button-row">
          <button onClick={() => pb.setRun((v) => !v)}>
            {pb.run ? 'pause' : 'play'}
          </button>
          <button onClick={pb.rewind}>rewind</button>
          <button onClick={reset}>restart run</button>
        </div>
      </ControlStrip>

      <div className="stats-row">
        <Stat label="step" value={`${pb.idx + 1}/${steps.length || 1}`} />
        <Stat label="visited" value={cur.vis.length} />
        <Stat label="frontier" value={cur.fr.join(' -> ') || 'empty'} />
        <Stat label="order" value={cur.vis.join(' -> ') || '-'} />
        <Stat label="note" value={cur.note || '-'} />
      </div>

      <svg
        viewBox="0 0 100 100"
        className="graph-stage"
        role="img"
        aria-label="graph traversal animation"
      >
        {G_EDGES.map(([a, b]) => {
          const traversed = cur.edges.some(
            ([x, y]) => (x === a && y === b) || (x === b && y === a),
          )
          return (
            <line
              key={`${a}-${b}`}
              x1={G_POS[a].x}
              y1={G_POS[a].y}
              x2={G_POS[b].x}
              y2={G_POS[b].y}
              className={traversed ? 'edge traversed' : 'edge'}
            />
          )
        })}

        {G_NODES.map(([id, x, y]) => (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              r="5"
              className={[
                'node',
                cur.vis.includes(id) ? 'visited' : '',
                cur.fr.includes(id) ? 'frontier' : '',
                cur.cur === id ? 'current' : '',
              ]
                .join(' ')
                .trim()}
            />
            <text x={x} y={y + 0.8} className="node-label">
              {id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function Pathfinding() {
  const [algo, setAlgo] = useState('astar')
  const [speed, setSpeed] = useState(40)
  const [walls, setWalls] = useState(() => randWalls())
  const [steps, setSteps] = useState([])
  const pb = usePlayback(steps.length, speed)

  const recompute = (w = walls) => {
    setSteps(simPath(algo, w))
    pb.rewind()
  }

  useEffect(() => {
    recompute(walls)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algo])

  const cur = steps[pb.idx] ?? {
    vis: [],
    fr: [],
    path: [],
    found: false,
    exp: 0,
    cost: 0,
    note: '',
  }

  const wallSet = useMemo(() => new Set(walls), [walls])
  const visSet = useMemo(() => new Set(cur.vis), [cur.vis])
  const frSet = useMemo(() => new Set(cur.fr), [cur.fr])
  const pathSet = useMemo(() => new Set(cur.path), [cur.path])

  const randomize = () => {
    const w = randWalls()
    setWalls(w)
    recompute(w)
  }

  const clear = () => {
    setWalls([])
    recompute([])
  }

  const toggle = (r, c) => {
    const id = toId(r, c)
    if (id === S || id === E) return
    const has = wallSet.has(id)
    const nw = has ? walls.filter((x) => x !== id) : [...walls, id]
    setWalls(nw)
    recompute(nw)
  }

  return (
    <div className="module">
      <div className="module-head">
        <h2>pathfinding lab</h2>
        <p>the only way to find something is to look for it</p>
      </div>

      <ControlStrip>
        <label>
          algorithm
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
            {PATH_OPTS.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          speed: {speed}ms
          <input
            type="range"
            min="15"
            max="150"
            step="5"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </label>

        <div className="button-row">
          <button onClick={() => pb.setRun((v) => !v)}>
            {pb.run ? 'pause' : 'play'}
          </button>
          <button onClick={pb.rewind}>rewind</button>
          <button onClick={randomize}>random walls</button>
          <button onClick={clear}>clear walls</button>
        </div>
      </ControlStrip>

      <div className="stats-row">
        <Stat label="step" value={`${pb.idx + 1}/${steps.length || 1}`} />
        <Stat label="expanded" value={cur.exp} />
        <Stat label="frontier" value={cur.fr.length} />
        <Stat label="path length" value={cur.path.length} />
        <Stat label="path cost" value={cur.cost} />
        <Stat label="status" value={cur.found ? 'path found' : 'searching'} />
      </div>

      <div className="stats-row">
        <Stat label="note" value={cur.note || '-'} />
      </div>

      <div className="grid-stage" role="img" aria-label="pathfinding grid">
        {Array.from({ length: R }).map((_, r) =>
          Array.from({ length: C }).map((__, c) => {
            const id = toId(r, c)
            const cls = ['cell']
            if (id === S) cls.push('start')
            else if (id === E) cls.push('end')
            else if (wallSet.has(id)) cls.push('wall')
            else if (pathSet.has(id)) cls.push('path')
            else if (frSet.has(id)) cls.push('frontier')
            else if (visSet.has(id)) cls.push('visited')

            return (
              <button
                key={id}
                className={cls.join(' ')}
                onClick={() => toggle(r, c)}
                aria-label={`cell ${r},${c}`}
              />
            )
          }),
        )}
      </div>
    </div>
  )
}

function ControlStrip({ children }) {
  return <div className="controls">{children}</div>
}

function Stat({ label, value }) {
  return (
    <article className="stat">
      <p>{label}</p>
      <h3>{value}</h3>
    </article>
  )
}

function randArr(n) {
  return Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 95))
}

function emptySort(n) {
  return {
    a: Array.from({ length: n }, (_, i) => i + 1),
    active: [],
    sorted: [],
    removed: [],
    cmp: 0,
    swp: 0,
    note: '',
  }
}

function simSort(src, mode) {
  const a = [...src]
  const out = []
  let cmp = 0
  let swp = 0
  let note = ''

  const push = (active = [], sorted = [], removed = []) => {
    out.push({ a: [...a], active, sorted, removed, cmp, swp, note })
  }

  push()

  if (mode === 'bubble') {
    for (let i = 0; i < a.length; i += 1) {
      for (let j = 0; j + 1 < a.length - i; j += 1) {
        cmp += 1
        push([j, j + 1], seq(a.length - i, a.length - 1))
        if (a[j] > a[j + 1]) {
          ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
          swp += 1
          push([j, j + 1], seq(a.length - i, a.length - 1))
        }
      }
      push([], seq(a.length - i - 1, a.length - 1))
    }
  } else if (mode === 'insertion') {
    const sorted = [0]
    for (let i = 1; i < a.length; i += 1) {
      let j = i
      while (j > 0) {
        cmp += 1
        push([j - 1, j], [...sorted])
        if (a[j - 1] <= a[j]) break
        ;[a[j - 1], a[j]] = [a[j], a[j - 1]]
        swp += 1
        push([j - 1, j], [...sorted])
        j -= 1
      }
      for (let k = 0; k <= i; k += 1) if (!sorted.includes(k)) sorted.push(k)
      push([], [...sorted])
    }
  } else if (mode === 'selection') {
    const sorted = []
    for (let i = 0; i < a.length; i += 1) {
      let mn = i
      for (let j = i + 1; j < a.length; j += 1) {
        cmp += 1
        push([mn, j], [...sorted])
        if (a[j] < a[mn]) {
          mn = j
          push([mn], [...sorted])
        }
      }
      if (mn !== i) {
        ;[a[i], a[mn]] = [a[mn], a[i]]
        swp += 1
        push([i, mn], [...sorted])
      }
      sorted.push(i)
      push([], [...sorted])
    }
  } else if (mode === 'quick') {
    const fixed = new Set()
    const q = (l, r) => {
      if (l > r) return
      if (l === r) {
        fixed.add(l)
        push([], [...fixed])
        return
      }
      const p = part(l, r)
      fixed.add(p)
      push([p], [...fixed])
      q(l, p - 1)
      q(p + 1, r)
    }

    const part = (l, r) => {
      const pv = a[r]
      let i = l
      for (let j = l; j < r; j += 1) {
        cmp += 1
        push([j, r], [...fixed])
        if (a[j] <= pv) {
          if (i !== j) {
            ;[a[i], a[j]] = [a[j], a[i]]
            swp += 1
            push([i, j], [...fixed])
          }
          i += 1
        }
      }
      if (i !== r) {
        ;[a[i], a[r]] = [a[r], a[i]]
        swp += 1
      }
      push([i], [...fixed])
      return i
    }

    q(0, a.length - 1)
    push([], seq(0, a.length - 1))
  } else if (mode === 'merge') {
    const tmp = Array(a.length).fill(0)
    const ms = (l, r) => {
      if (r - l <= 1) return
      const m = (l + r) >> 1
      ms(l, m)
      ms(m, r)
      let i = l
      let j = m
      let k = l
      while (i < m && j < r) {
        cmp += 1
        push([i, j])
        if (a[i] <= a[j]) tmp[k++] = a[i++]
        else tmp[k++] = a[j++]
      }
      while (i < m) tmp[k++] = a[i++]
      while (j < r) tmp[k++] = a[j++]
      for (let t = l; t < r; t += 1) {
        a[t] = tmp[t]
        swp += 1
        push([t])
      }
    }

    ms(0, a.length)
    push([], seq(0, a.length - 1))
  } else if (mode === 'heap') {
    const sorted = []
    const down = (i, n) => {
      for (;;) {
        let b = i
        const l = i * 2 + 1
        const r = l + 1
        if (l < n) {
          cmp += 1
          if (a[l] > a[b]) b = l
        }
        if (r < n) {
          cmp += 1
          if (a[r] > a[b]) b = r
        }
        if (b === i) break
        ;[a[i], a[b]] = [a[b], a[i]]
        swp += 1
        push([i, b], [...sorted])
        i = b
      }
    }

    for (let i = (a.length >> 1) - 1; i >= 0; i -= 1) down(i, a.length)
    for (let n = a.length - 1; n > 0; n -= 1) {
      ;[a[0], a[n]] = [a[n], a[0]]
      swp += 1
      sorted.push(n)
      push([0, n], [...sorted])
      down(0, n)
    }
    sorted.push(0)
    push([], [...sorted])
  } else if (mode === 'stalin') {
    const removed = []
    let keep = 0
    for (let i = 1; i < a.length; i += 1) {
      cmp += 1
      push([keep, i], seq(0, keep), removed)
      if (a[i] >= a[keep]) {
        keep = i
      } else {
        removed.push(i)
        a[i] = 1
        note = `purged ${removed.length}`
        push([i], seq(0, keep), removed)
      }
    }
    push([], seq(0, keep), removed)
  } else if (mode === 'bogo') {
    let tries = 0
    const lim = 7000
    while (tries < lim) {
      if (isSorted(a, () => (cmp += 1))) {
        note = `sorted after ${tries} shuffles`
        push([], seq(0, a.length - 1))
        break
      }
      shuffle(a)
      swp += a.length
      tries += 1
      note = `shuffle ${tries}`
      push()
    }
    if (tries === lim) {
      note = 'shuffle cap reached'
      push()
    }
  }

  if (!out.length) return [emptySort(src.length)]
  return out
}

function isSorted(a, bump) {
  for (let i = 1; i < a.length; i += 1) {
    bump()
    if (a[i - 1] > a[i]) return false
  }
  return true
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
}

function seq(l, r) {
  if (r < l) return []
  const out = []
  for (let i = l; i <= r; i += 1) out.push(i)
  return out
}

function simTrav(mode, start) {
  const out = []
  const vis = new Set()
  const edges = []

  const push = (cur, fr, note = '') => {
    out.push({ cur, vis: [...vis], fr, edges: [...edges], note })
  }

  if (mode === 'bfs') {
    const q = [start]
    let qi = 0
    vis.add(start)
    push(start, [start])
    while (qi < q.length) {
      const u = q[qi++]
      for (const v of G_ADJ[u]) {
        if (vis.has(v)) continue
        vis.add(v)
        q.push(v)
        edges.push([u, v])
        push(v, q.slice(qi))
      }
    }
    return out
  }

  if (mode === 'dfs') {
    const st = [start]
    push(start, [...st])
    while (st.length) {
      const u = st.pop()
      if (vis.has(u)) continue
      vis.add(u)
      push(u, [...st])
      const nxt = [...G_ADJ[u]].reverse()
      for (const v of nxt) {
        if (vis.has(v)) continue
        edges.push([u, v])
        st.push(v)
        push(u, [...st])
      }
    }
    return out
  }

  if (mode === 'iddfs') {
    const globalVis = new Set()
    const n = G_NODES.length
    for (let lim = 0; lim < n; lim += 1) {
      const st = [[start, 0, null]]
      const seen = new Set()
      while (st.length) {
        const [u, d, p] = st.pop()
        if (d > lim || seen.has(u)) continue
        seen.add(u)
        if (!globalVis.has(u)) {
          globalVis.add(u)
          vis.add(u)
        }
        if (p) edges.push([p, u])
        push(u, st.map((x) => x[0]), `depth ${lim}`)
        if (d === lim) continue
        const nxt = [...G_ADJ[u]].reverse()
        for (const v of nxt) if (!seen.has(v)) st.push([v, d + 1, u])
      }
      if (globalVis.size === n) break
    }
    return out
  }

  const target = 'i'
  const pq = new MinHeap((x, y) => x.h - y.h || x.t - y.t)
  let tick = 0
  pq.push({ u: start, h: gDist(start, target), t: tick++, p: null })
  while (pq.size()) {
    const { u, p } = pq.pop()
    if (vis.has(u)) continue
    vis.add(u)
    if (p) edges.push([p, u])
    const fr = pq.values().map((x) => x.u)
    push(u, fr, `target ${target}`)
    for (const v of G_ADJ[u]) {
      if (vis.has(v)) continue
      pq.push({ u: v, h: gDist(v, target), t: tick++, p: u })
    }
  }

  return out
}

function gDist(a, b) {
  const dx = G_POS[a].x - G_POS[b].x
  const dy = G_POS[a].y - G_POS[b].y
  return dx * dx + dy * dy
}

function randWalls() {
  const out = []
  for (let r = 0; r < R; r += 1) {
    for (let c = 0; c < C; c += 1) {
      const id = toId(r, c)
      if (id === S || id === E) continue
      if (Math.random() < 0.2) out.push(id)
    }
  }
  return out
}

function simPath(mode, wallArr) {
  const walls = new Set(wallArr)
  if (mode === 'dfs') return runGridDfs(walls)
  if (mode === 'dijkstra') return runDijkstra(walls)
  if (mode === 'greedy') return runGreedy(walls)
  if (mode === 'astar') return runAStar(walls)
  if (mode === 'bibfs') return runBiBfs(walls)
  return runBfsGrid(walls)
}

function runBfsGrid(walls) {
  const out = [packPath([S], [S], [], false, 0, 0, 'queue')]
  const q = [S]
  const vis = new Set([S])
  const parent = new Map()
  let qi = 0
  let exp = 0

  while (qi < q.length) {
    const u = q[qi++]
    exp += 1
    for (const v of neighbors(u)) {
      if (walls.has(v) || vis.has(v)) continue
      vis.add(v)
      parent.set(v, u)
      q.push(v)
      if (v === E) {
        const path = unwind(parent, E)
        return [...out, packPath([...vis], q.slice(qi), path, true, exp, path.length - 1, 'queue')]
      }
      out.push(packPath([...vis], q.slice(qi), [], false, exp, 0, 'queue'))
    }
  }

  return out
}

function runGridDfs(walls) {
  const out = [packPath([S], [S], [], false, 0, 0, 'stack')]
  const st = [S]
  const seen = new Set([S])
  const vis = new Set()
  const parent = new Map()
  let exp = 0

  while (st.length) {
    const u = st.pop()
    if (vis.has(u)) continue
    vis.add(u)
    exp += 1
    if (u === E) {
      const path = unwind(parent, E)
      out.push(packPath([...vis], [...st], path, true, exp, path.length - 1, 'stack'))
      return out
    }
    const nxt = neighbors(u).reverse()
    for (const v of nxt) {
      if (walls.has(v) || seen.has(v)) continue
      seen.add(v)
      parent.set(v, u)
      st.push(v)
      out.push(packPath([...vis], [...st], [], false, exp, 0, 'stack'))
    }
  }

  return out
}

function runDijkstra(walls) {
  const out = [packPath([S], [S], [], false, 0, 0, 'cost frontier')]
  const pq = new MinHeap((x, y) => x.g - y.g)
  const dist = new Map([[S, 0]])
  const parent = new Map()
  const vis = new Set()
  pq.push({ v: S, g: 0 })
  let exp = 0

  while (pq.size()) {
    const cur = pq.pop()
    const u = cur.v
    if (vis.has(u)) continue
    vis.add(u)
    exp += 1

    if (u === E) {
      const path = unwind(parent, E)
      return [...out, packPath([...vis], pq.values().map((x) => x.v), path, true, exp, dist.get(E) ?? 0, 'cost frontier')]
    }

    for (const v of neighbors(u)) {
      if (walls.has(v) || vis.has(v)) continue
      const cand = (dist.get(u) ?? 1e9) + 1
      if (cand >= (dist.get(v) ?? 1e9)) continue
      dist.set(v, cand)
      parent.set(v, u)
      pq.push({ v, g: cand })
      out.push(packPath([...vis], pq.values().map((x) => x.v), [], false, exp, 0, 'cost frontier'))
    }
  }

  return out
}

function runGreedy(walls) {
  const out = [packPath([S], [S], [], false, 0, 0, 'heuristic frontier')]
  const pq = new MinHeap((x, y) => x.h - y.h)
  const vis = new Set()
  const seen = new Set([S])
  const parent = new Map()
  pq.push({ v: S, h: manhattan(S, E) })
  let exp = 0

  while (pq.size()) {
    const cur = pq.pop()
    const u = cur.v
    if (vis.has(u)) continue
    vis.add(u)
    exp += 1

    if (u === E) {
      const path = unwind(parent, E)
      return [...out, packPath([...vis], pq.values().map((x) => x.v), path, true, exp, path.length - 1, 'heuristic frontier')]
    }

    for (const v of neighbors(u)) {
      if (walls.has(v) || seen.has(v)) continue
      seen.add(v)
      parent.set(v, u)
      pq.push({ v, h: manhattan(v, E) })
      out.push(packPath([...vis], pq.values().map((x) => x.v), [], false, exp, 0, 'heuristic frontier'))
    }
  }

  return out
}

function runAStar(walls) {
  const out = [packPath([S], [S], [], false, 0, 0, 'f = g + h')]
  const pq = new MinHeap((x, y) => x.f - y.f || x.g - y.g)
  const g = new Map([[S, 0]])
  const parent = new Map()
  const vis = new Set()
  pq.push({ v: S, g: 0, f: manhattan(S, E) })
  let exp = 0

  while (pq.size()) {
    const cur = pq.pop()
    const u = cur.v
    if (vis.has(u)) continue
    vis.add(u)
    exp += 1

    if (u === E) {
      const path = unwind(parent, E)
      return [...out, packPath([...vis], pq.values().map((x) => x.v), path, true, exp, g.get(E) ?? 0, 'f = g + h')]
    }

    for (const v of neighbors(u)) {
      if (walls.has(v) || vis.has(v)) continue
      const cand = (g.get(u) ?? 1e9) + 1
      if (cand >= (g.get(v) ?? 1e9)) continue
      g.set(v, cand)
      parent.set(v, u)
      pq.push({ v, g: cand, f: cand + manhattan(v, E) })
      out.push(packPath([...vis], pq.values().map((x) => x.v), [], false, exp, 0, 'f = g + h'))
    }
  }

  return out
}

function runBiBfs(walls) {
  const out = [packPath([S, E], [S, E], [], false, 0, 0, 'two frontiers')]
  const q1 = [S]
  const q2 = [E]
  const vis1 = new Set([S])
  const vis2 = new Set([E])
  const p1 = new Map()
  const p2 = new Map()
  let i1 = 0
  let i2 = 0
  let exp = 0

  while (i1 < q1.length && i2 < q2.length) {
    const side1 = q1.length - i1 <= q2.length - i2
    const meet = side1
      ? expandBi(q1, vis1, p1, vis2, walls, i1)
      : expandBi(q2, vis2, p2, vis1, walls, i2)

    if (side1) i1 = meet.next
    else i2 = meet.next

    exp += 1
    const visAll = [...new Set([...vis1, ...vis2])]
    const fr = [...q1.slice(i1), ...q2.slice(i2)]

    if (meet.node !== -1) {
      const path = unwindBi(p1, p2, meet.node)
      out.push(packPath(visAll, fr, path, true, exp, path.length - 1, 'two frontiers'))
      return out
    }

    out.push(packPath(visAll, fr, [], false, exp, 0, 'two frontiers'))
  }

  return out
}

function expandBi(q, own, pOwn, other, walls, idx) {
  if (idx >= q.length) return { node: -1, next: idx }
  const u = q[idx]
  const next = idx + 1
  for (const v of neighbors(u)) {
    if (walls.has(v) || own.has(v)) continue
    own.add(v)
    pOwn.set(v, u)
    q.push(v)
    if (other.has(v)) return { node: v, next }
  }
  return { node: -1, next }
}

function packPath(vis, fr, path, found, exp, cost, note) {
  return { vis, fr, path, found, exp, cost, note }
}

function unwind(parent, end) {
  const path = []
  let cur = end
  while (cur !== undefined) {
    path.push(cur)
    cur = parent.get(cur)
  }
  path.reverse()
  return path
}

function unwindBi(p1, p2, meet) {
  const left = []
  let cur = meet
  while (cur !== undefined) {
    left.push(cur)
    cur = p1.get(cur)
  }
  left.reverse()

  const right = []
  cur = p2.get(meet)
  while (cur !== undefined) {
    right.push(cur)
    cur = p2.get(cur)
  }

  return [...left, ...right]
}

function neighbors(id) {
  const r = Math.floor(id / C)
  const c = id % C
  const out = []
  for (const [dr, dc] of D4) {
    const nr = r + dr
    const nc = c + dc
    if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue
    out.push(toId(nr, nc))
  }
  return out
}

function toId(r, c) {
  return r * C + c
}

function manhattan(a, b) {
  const ar = Math.floor(a / C)
  const ac = a % C
  const br = Math.floor(b / C)
  const bc = b % C
  return Math.abs(ar - br) + Math.abs(ac - bc)
}

class MinHeap {
  constructor(cmp) {
    this.a = []
    this.cmp = cmp
  }

  size() {
    return this.a.length
  }

  values() {
    return this.a
  }

  push(x) {
    const a = this.a
    a.push(x)
    let i = a.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.cmp(a[p], a[i]) <= 0) break
      ;[a[p], a[i]] = [a[i], a[p]]
      i = p
    }
  }

  pop() {
    const a = this.a
    if (!a.length) return null
    const top = a[0]
    const last = a.pop()
    if (a.length) {
      a[0] = last
      let i = 0
      for (;;) {
        let b = i
        const l = i * 2 + 1
        const r = l + 1
        if (l < a.length && this.cmp(a[l], a[b]) < 0) b = l
        if (r < a.length && this.cmp(a[r], a[b]) < 0) b = r
        if (b === i) break
        ;[a[i], a[b]] = [a[b], a[i]]
        i = b
      }
    }
    return top
  }
}

export default App
