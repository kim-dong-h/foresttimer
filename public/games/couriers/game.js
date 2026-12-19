(() => {
'use strict';
const buildId = 'counterpost-c3-r1';
const keys = ['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'];
const dx = [1,0,-1,0], dy = [0,-1,0,1], cells = 25, pairs = 625, size = 100;
const x = p => p%5, y = p => Math.floor(p/5);
const pair = (a,b) => a*cells+b, A = p => Math.floor(p/cells), B = p => p%cells;
const num = i => String(i+1).padStart(3,'0'), chapterOf = i => Math.floor(i/20);
const chapters = [
  ['첫 야간 배달','입문','좌우 반전에 익숙해지세요. 002–004는 벽 없는 연습 지도예요.','첫 야간 우표'],
  ['셔터 골목','초급','한 명만 벽이나 지도 끝에 걸리게 해서 간격을 바꾸세요.','골목 우표'],
  ['돌아오는 편지','중급','051–060에서는 먼저 도착한 배달부도 목적지에서 빼내야 해요.','왕복 우표'],
  ['긴 우회로','상급','목적지로 바로 향하기보다 벽 사이 통로를 먼저 찾아보세요.','우회 우표'],
  ['새벽 마감','전문가','091–100에서는 최단 경로보다 한 번만 더 움직일 수 있어요.','새벽 우표']
];
const spare = i => i > 0 && i < 4 ? 5 : i < 20 ? 4 : i < 50 ? 3 : i < 90 ? 2 : 1;
const clean = s => s.replace(/ /g,'');
function advance(map,p,d,sign) {
  const col = x(p)+dx[d]*sign, row = y(p)+dy[d], q = row*5+col;
  return col >= 0 && col < 5 && row >= 0 && row < 5 && map[q] !== '#' ? q : p;
}
const step = (map,p,d) => pair(advance(map,A(p),d,1),advance(map,B(p),d,-1));
const leaves = (p,q,g) => (A(p) === A(g) && A(q) !== A(g)) || (B(p) === B(g) && B(q) !== B(g));
const needsBlock = (p,g) => x(A(p))+x(B(p)) !== x(A(g))+x(B(g)) || y(A(p))-y(B(p)) !== y(A(g))-y(B(g));
const marker = (map,a,b) => pair(map.indexOf(a),map.indexOf(b));
function canonical(map) {
  let min = map;
  for (let mask = 1; mask < 4; mask++) {
    let reflected = '';
    for (let i = 0; i < cells; i++) reflected += map[(mask & 2 ? 4-y(i) : y(i))*5+(mask & 1 ? 4-x(i) : x(i))];
    if (reflected < min) min = reflected;
  }
  return min;
}
function graph(map) {
  const incoming = Array.from({length:pairs},() => []), pos = [];
  for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) {
    if (map[a] === '#' || map[b] === '#') continue;
    const p = pair(a,b);
    if (a !== b) pos.push(p);
    for (let d = 0; d < 4; d++) {
      const q = step(map,p,d);
      if (p !== q) incoming[q].push(p);
    }
  }
  return {map,incoming,pos};
}
function reverse(incoming,goal,stay = false) {
  const dist = new Int16Array(pairs).fill(-1), queue = [goal];
  dist[goal] = 0;
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    for (const prev of incoming[p]) {
      if (dist[prev] >= 0 || (stay && leaves(prev,p,goal))) continue;
      dist[prev] = dist[p]+1; queue.push(prev);
    }
  }
  return dist;
}
function search(map,from,done,allow) {
  const prev = new Int16Array(pairs).fill(-1), dirs = new Uint8Array(pairs), queue = [from];
  prev[from] = from;
  for (let i = 0; i < queue.length; i++) {
    let p = queue[i];
    if (done(p)) {
      const path = [], end = p;
      while (p !== from) { path.push(dirs[p]); p = prev[p]; }
      return {end,path:path.reverse()};
    }
    for (let d = 0; d < 4; d++) {
      const q = step(map,p,d);
      if (prev[q] !== -1 || (allow && !allow(p,q))) continue;
      prev[q] = p; dirs[q] = d; queue.push(q);
    }
  }
  return null;
}
const templates = [
  '..... ..##. .#... ...#. ...#.', '..... .#### ..... ####. .....',
  '..... ####. ...#. .###. .....', '..... .###. ..... .###. .....',
  '..#.. ..#.. ..... .##.# .....', '..... .#### ..... .###. .....',
  '..... ###.. ..... ..### .....', '..... .###. ...#. .#... .....',
  '..... .#### ..... ####. ....#', '..... ####. ..... .#### .....',
  '..... .#### ..... ###.. .....', '..... .#### ..#.. .##.. .....',
  '..... ####. ..... .###. ...#.', '.#... ...#. ###.. ...#. .....',
  '..... .###. .#... .#.#. ...#.', '..... .#.#. ..#.. .#.#. .....',
  '..... .#### ..... .#### #....', '..... ####. ....# .#### .....'
].map(clean);
const bands = [
  [0,5,8,[5,5,5,6,6,6,6,6,7,7,7,7,8,8,8,8]],
  [1,8,11,[8,8,8,8,9,9,9,9,9,10,10,10,10,10,11,11,11,11,11,11]],
  [0,11,13,[11,11,11,12,12,12,12,13,13,13]],
  [2,13,16,[13,13,13,14,14,14,14,15,15,16]],
  [0,16,19,[16,16,16,16,16,16,16,16,17,17,17,17,17,18,18,18,18,19,19,19]],
  [0,19,24,[19,19,19,19,19,19,20,20,20,20,21,21,21,21,22,22,22,23,23,24]]
];
function campaign() {
  let seed = 2183999;
  function shuffle(arr) {
    for (let i = arr.length-1; i > 0; i--) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const j = seed%(i+1);
      [arr[i],arr[j]] = [arr[j],arr[i]];
    }
    return arr;
  }
  const maps = ['#b..a #.... ..... ....B A..#.','A.... ..a.. ..... ....B ..b..',
    '..... ..b.. ..a.. ....B A....','..... .b... ...a. ....B A....'].map(clean);
  const depths = maps.map(m => {
    const g = marker(m,'a','b'); return search(m,marker(m,'A','B'),p => p === g)?.path.length ?? -1;
  });
  const used = new Set(maps.map(canonical));
  const pools = Array.from({length:3},() => Array.from({length:25},() => new Map()));
  const wanted = pools.map(() => new Uint8Array(25)), allowed = pools.map(() => new Uint8Array(25));
  for (const [k,lo,hi,targets] of bands) {
    for (let d = lo; d <= hi; d++) allowed[k][d] = 1;
    targets.forEach(d => wanted[k][d]++);
  }
  const full = (k,d) => pools[k][d].size >= wanted[k][d]+8;
  const graphs = templates.map(map => {
    const g = graph(map); shuffle(g.pos); return {...g,goals:shuffle(g.pos.slice())};
  });
  const rounds = Math.max(...graphs.map(g => g.goals.length));
  for (let i = 0; i < rounds; i++) {
    for (const {map,incoming,pos,goals} of graphs) {
      const goal = goals[i];
      if (goal === undefined) continue;
      const dist = reverse(incoming,goal), ga = A(goal), gb = B(goal), added = [0,0,0];
      let fixed;
      for (let j = 0; j < pos.length; j++) {
        const p = pos[(j+i*7)%pos.length], a = A(p), b = B(p), d = dist[p];
        if (d < 5 || d > 24 || a === ga || b === gb || a === gb || b === ga) continue;
        const eligible = k => allowed[k][d] && !(added[k] & (1<<d)) && !full(k,d);
        const normal = eligible(0), block = eligible(1) && needsBlock(p,goal);
        let release = false;
        if (eligible(2)) {
          fixed ||= reverse(incoming,goal,true);
          release = fixed[p] < 0 || fixed[p] > d+2;
        }
        if (!(normal || block || release)) continue;
        const chars = [...map];
        chars[a] = 'A'; chars[b] = 'B'; chars[ga] = 'a'; chars[gb] = 'b';
        const grid = chars.join(''), id = canonical(grid);
        if (used.has(id)) continue;
        [normal,block,release].forEach((yes,k) => {
          if (yes && !pools[k][d].has(id)) {
            pools[k][d].set(id,{grid,id,d}); added[k] |= 1<<d;
          }
        });
      }
    }
    if (wanted.every((arr,k) => arr.every((n,d) => !n || full(k,d)))) break;
  }
  const groups = bands.map(() => []);
  const slots = bands.flatMap(([kind,lo,hi,targets],b) => targets.map(depth => ({b,kind,lo,hi,depth})));
  slots.sort((a,b) => b.kind-a.kind || b.depth-a.depth);
  const pick = (s,d) => [...pools[s.kind][d].values()].find(e => !used.has(e.id));
  function assign(s,e) { used.add(e.id); groups[s.b].push(e); s.filled = true; }
  for (const s of slots) {
    const e = pick(s,s.depth); if (e) assign(s,e);
  }
  for (const s of slots) {
    if (s.filled) continue;
    const near = Array.from({length:s.hi-s.lo+1},(_,j) => s.lo+j).sort((a,b) => Math.abs(a-s.depth)-Math.abs(b-s.depth));
    const e = near.map(d => pick(s,d)).find(Boolean);
    if (!e) throw new Error(`퀘스트 지도 부족: ${s.b+1} / ${s.depth}`);
    assign(s,e);
  }
  for (const group of groups) for (const e of group.sort((a,b) => a.d-b.d)) { maps.push(e.grid); depths.push(e.d); }
  const lessons = ['첫 신호','엇갈린 두 걸음','위로 나란히','한 번 더 멀리'];
  return maps.map((map,i) => ({map,min:depths[i],limit:depths[i]+spare(i),start:marker(map,'A','B'),goal:marker(map,'a','b'),name:lessons[i] || chapters[chapterOf(i)][0]}));
}
const buildAt = performance.now();
let levels;
try {
  levels = campaign();
  if (levels.length !== size) throw new Error('퀘스트 수가 100개가 아닙니다.');
} catch (error) {
  document.getElementById('headline').textContent = '노선을 불러오지 못했어요';
  document.getElementById('detail').textContent = '압축을 모두 푼 뒤 index.html을 다시 열어 주세요.';
  throw error;
}
const campaignBuildMs = Math.round(performance.now()-buildAt);
const median = values => {
  if (!values.length) return null;
  const sorted = values.slice().sort((a,b) => a-b), mid = Math.floor(sorted.length/2);
  return sorted.length%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
};
const chapterStats = chapters.map((_,c) => {
  const part = levels.slice(c*20,c*20+20).map(l => l.min);
  return {range:`${Math.min(...part)}–${Math.max(...part)}`,median:median(part)};
});
const fresh = (l,phase = 'play') => ({l,p:l.start,left:l.limit,phase});
const won = s => s.phase === 'win';
const score = s => won(s) ? 100+s.left*10 : 0;
const optimal = i => 100+spare(i)*10;
function turn(s,d) {
  if (s.phase !== 'play') return s;
  const p = step(s.l.map,s.p,d);
  if (p === s.p) return s;
  const left = s.left-1;
  return {l:s.l,p,left,phase:p === s.l.goal ? 'win' : left > 0 ? 'play' : 'loss'};
}
const replay = (l,path) => path.reduce(turn,fresh(l));
let fingerprint = 2166136261;
for (const l of levels) for (const c of `${l.map}:${l.limit};`) fingerprint = Math.imul(fingerprint^c.charCodeAt(0),16777619);
const campaignId = (fingerprint >>> 0).toString(16);
const goalPath = (l,p,allow) => search(l.map,p,q => q === l.goal,allow);
function compare(l) {
  const direct = goalPath(l,l.start), b = search(l.map,l.start,p => B(p) === B(l.goal));
  const rest = b && goalPath(l,b.end);
  const result = (path,reachable) => {
    const end = replay(l,path);
    return {cleared:won(end),moves:l.limit-end.left,plannedMoves:reachable ? path.length : null,left:end.left,score:score(end)};
  };
  return {shortest:result(direct?.path || [],!!direct),bFirst:result(b ? b.path.concat(rest?.path || []) : [],!!rest)};
}
window.measureBalance = format => {
  const firstQuest = {quest:'001',...compare(levels[0])};
  const strategies = [{name:'두 목적지 최단 우선',score:firstQuest.shortest.score},
    {name:'B 목적지 먼저',score:firstQuest.bFirst.score}];
  if (format === 'strategies') return strategies;
  const quests = [firstQuest,...levels.slice(1).map((l,i) => ({quest:num(i+1),...compare(l)}))];
  const stats = chapters.map(([name],i) => {
    const part = quests.slice(i*20,i*20+20), summary = key => {
      const wins = part.filter(q => q[key].cleared);
      return {clearRate:wins.length/part.length,extraMovesMedian:median(wins.map(q => q[key].moves-q.shortest.moves))};
    };
    return {chapter:i+1,name,shortest:summary('shortest'),bFirst:summary('bFirst'),
      meanScoreGap:part.reduce((sum,q) => sum+q.shortest.score-q.bFirst.score,0)/part.length};
  });
  return {strategies,buildId,campaignId,firstQuest,chapters:stats,quests};
};
window.exportCampaign = () => levels.map(l => l.map);
window.auditCampaign = () => {
  const ranges = [[3,8],[8,11],[11,16],[16,19],[19,24]];
  const questsByNumber = levels.map((l,i) => {
    const path = goalPath(l,l.start)?.path, end = path && replay(l,path);
    const minMoves = path?.length ?? -1;
    const q = {quest:num(i),minMoves,limit:l.limit,spareMoves:minMoves < 0 ? null : l.limit-minMoves,
      cleared:!!end && won(end),matchesPlan:minMoves >= 0 && minMoves === l.min};
    // Constrained BFS: change only which transitions are allowed, not how they move.
    if (i >= 20 && i < 40) {
      q.minWithoutSingleBlock = goalPath(l,l.start,(p,n) => A(p) !== A(n) && B(p) !== B(n))?.path.length ?? null;
      q.needsSingleBlock = q.cleared && (q.minWithoutSingleBlock === null || q.minWithoutSingleBlock > l.limit);
    }
    if (i >= 50 && i < 60) {
      q.minWithoutRelease = goalPath(l,l.start,(p,n) => !leaves(p,n,l.goal))?.path.length ?? null;
      q.needsRelease = q.cleared && (q.minWithoutRelease === null || q.minWithoutRelease > l.limit);
    }
    return q;
  });
  const stats = chapters.map((_,i) => {
    const part = questsByNumber.slice(i*20,i*20+20);
    const distances = part.filter(q => q.cleared && q.minMoves > 0 && q.minMoves <= q.limit).map(q => q.minMoves);
    return {range:distances.length ? `${Math.min(...distances)}–${Math.max(...distances)}` : null,
      median:distances.length === 20 ? median(distances) : null,covered:distances.length};
  });
  const subset = pred => questsByNumber.filter(pred).map(q => q.quest);
  const l = levels[0], success = replay(l,[0,2,0,2,0,0,1,1,0,0,1,1]), failure = replay(l,[0,2,0,2,0,2,0,2,0,2,0,2]);
  return {buildId,campaignId,campaignBuildMs,quests:levels.length,
    uniqueUpToReflection:new Set(levels.map(l => canonical(l.map))).size,
    chapters:stats,
    increasingMedians:stats.every((s,i) => s.covered === 20 && (!i || s.median > stats[i-1].median)),
    nondecreasingMinMoves:questsByNumber.every((q,i) => i < 2 || q.minMoves >= questsByNumber[i-1].minMoves),
    unsolved:subset(q => !q.cleared || !q.matchesPlan),
    outsideTargetRange:subset((q,i) => {
      const [lo,hi] = ranges[chapterOf(i)]; return q.minMoves < lo || q.minMoves > hi || q.spareMoves !== spare(i);
    }),
    chapter2NeedsBlock:subset(q => q.needsSingleBlock).length,
    mustRelease051to060:subset(q => q.needsRelease).length,
    finalTenWithOneSpare:questsByNumber.slice(90,100).filter(q => q.cleared && q.spareMoves === 1).length,
    firstQuest:{...compare(l),startLimit:l.limit,leftAfterDownTwice:replay(l,[3,3]).left,
      lastMoveWin:won(success) && success.left === 0,winScore:score(success),
      exhausted:failure.phase === 'loss',lossScore:score(failure),inputAfterEndIgnored:turn(failure,0) === failure && turn(success,0) === success},
    questsByNumber};
};
const $ = id => document.getElementById(id);
const board = $('board'), picker = $('picker'), start = $('start'), next = $('next'), detail = $('detail');
const buttons = keys.map(k => document.querySelector(`[data-dir="${k}"]`));
const savedKey = 'counterpost.campaign.v5', best = Array(size).fill(0);
let persistent = true, count = 0;
function save() {
  if (persistent) {
    try { localStorage.setItem(savedKey,JSON.stringify({campaignId,best})); }
    catch (_) { persistent = false; }
  }
  $('save-note').hidden = persistent;
}
try {
  const stored = JSON.parse(localStorage.getItem(savedKey) || 'null');
  const saved = stored?.campaignId === campaignId ? stored.best : null;
  while (Array.isArray(saved) && count < size) {
    const n = saved[count];
    if (!Number.isInteger(n) || n < 100 || n > optimal(count) || n%10) break;
    best[count++] = n;
  }
} catch (_) {}
save();
const unlocked = () => Math.min(count,size-1);
let route = unlocked(), chapter = chapterOf(route), state = fresh(levels[route],'intro'), newStamp = false;
let docks, walls, since = null, elapsed = 0, seconds = -1;
let frameId = null, timer = null, motion = null, pose, flashUntil = null;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// Run from the console on demand; no additional search or report work at boot.
window.runReleaseChecks = () => {
  const snapshot = () => JSON.stringify({route,chapter,p:state.p,left:state.left,phase:state.phase,
    score:score(state),count,best,since,elapsed,board:board.getAttribute('aria-label'),
    leftText:$('left').textContent,headline:$('headline').textContent});
  const before = snapshot(), campaign = window.auditCampaign(), afterAudit = snapshot();
  const balance = window.measureBalance(), afterBalance = snapshot();
  const strategyArray = window.measureBalance('strategies');
  const {firstQuest:q} = campaign, {firstQuest:b,strategies:s} = balance;
  const detail001 = balance.quests?.[0];
  // The console and ZIP tools must reject the same 001 inconsistency as #qa.
  const balance001 = b?.quest === '001' && detail001?.quest === '001' &&
    ['shortest','bFirst'].every((key,i) => b[key] && detail001[key] && q[key] &&
      ['cleared','moves','plannedMoves','left','score'].every(field =>
        detail001[key][field] === b[key][field] && b[key][field] === q[key][field]) &&
      b[key].score === s?.[i]?.score);
  const checks = {
    campaign:campaign.quests === 100 && campaign.uniqueUpToReflection === 100 &&
      !campaign.unsolved.length && !campaign.outsideTargetRange.length && campaign.increasingMedians &&
      campaign.chapter2NeedsBlock === 20 && campaign.mustRelease051to060 === 10 && campaign.finalTenWithOneSpare === 10,
    balance:balance001 && Array.isArray(s) && s.length === 2 && s[0]?.name !== s[1]?.name &&
      s.every(e => typeof e?.name === 'string' && e.name.trim() && Number.isFinite(e.score)) &&
      JSON.stringify(s) === JSON.stringify(strategyArray) && s[0].score === 140 && s[1].score === 130 &&
      b.shortest.moves === 8 && b.bFirst.moves === 9,
    firstQuestRules:q.startLimit === 12 && q.leftAfterDownTwice === 11 && q.lastMoveWin &&
      q.winScore === 100 && q.exhausted && q.lossScore === 0 && q.inputAfterEndIgnored,
    stateUnchanged:before === afterAudit && before === afterBalance && before === snapshot()
  };
  return {buildId,campaignId,campaignBuildMs,checks,passed:Object.values(checks).every(Boolean),campaign,balance,strategyArray};
};
function add(parent,tag,cls,label) {
  const el = document.createElement(tag); el.className = cls;
  if (label) el.textContent = label;
  parent.append(el); return el;
}
const tokens = ['a','b'].map(c => {
  const el = add(board,'span',`token is-${c}`), bot = add(el,'span','bot');
  add(bot,'b','',c.toUpperCase()); add(el,'span','impact','×'); return {el,bot};
});
const chapterButtons = chapters.map(([name],c) => {
  const b = add($('chapters'),'button','',`${c+1}장`);
  b.type = 'button';
  b.onclick = () => { chapter = c; renderPicker(); }; return b;
});
const questButtons = Array.from({length:20},(_,j) => {
  const b = add($('quests'),'button',''); b.type = 'button';
  b.onclick = () => {
    const i = chapter*20+j;
    if (i > unlocked()) return;
    select(i,'intro'); picker.open = false; focus(start);
  };
  return b;
});
function renderPicker() {
  chapterButtons.forEach((b,c) => {
    const earned = count >= (c+1)*20;
    b.setAttribute('aria-pressed',c === chapter);
    b.textContent = `${c+1}장${earned ? ' ✓' : ''}`;
    b.setAttribute('aria-label',`${c+1}장 ${chapters[c][0]}${earned ? ', 우표 획득' : ''}`);
  });
  const [name,difficulty,tip] = chapters[chapter], done = Math.max(0,Math.min(20,count-chapter*20));
  $('chapter-info').textContent = `${name} · ${difficulty} · ${done}/20 완료 · 최단 ${chapterStats[chapter].range}회. ${tip}`;
  questButtons.forEach((b,j) => {
    const i = chapter*20+j, stamp = best[i] ? best[i] === optimal(i) ? ' ★' : ' ✓' : '';
    b.textContent = num(i)+stamp; b.disabled = i > unlocked();
    b.setAttribute('aria-pressed',i === route);
    b.setAttribute('aria-label',`${num(i)} 퀘스트, 최단 ${levels[i].min}회, ${b.disabled ? '잠김' : best[i] ? `최고 ${best[i]}점${stamp === ' ★' ? ', 최단 완료' : ''}` : '미완료'}`);
  });
  $('current').textContent = num(route); $('progress').textContent = `완료 ${count}/${size}`;
  $('total').textContent = best.reduce((sum,n) => sum+n,0);
  $('record').textContent = best[route] ? `${best[route]}점${best[route] === optimal(route) ? ' ★' : ' ✓'}` : '—';
  $('album').textContent = `${Math.floor(count/20)}/5`;
  stamps.forEach((el,c) => {
    const earned = count >= (c+1)*20;
    el.toggleAttribute('data-earned',earned);
    el.lastElementChild.textContent = earned ? '획득 ✓' : '미획득';
  });
}
const stamps = chapters.map(([, , ,name],c) => {
  const item = add($('stamps'),'li','stamp');
  add(item,'strong','',`${c+1} · ${name}`); add(item,'small',''); return item;
});
const coord = p => `${y(p)+1}행 ${x(p)+1}열`;
function build(l) {
  walls = []; docks = []; board.replaceChildren();
  [...l.map].forEach((c,p) => {
    const cell = add(board,'span',c === '#' ? 'cell wall' : 'cell');
    if (c === '#') walls.push(coord(p));
    if (c === 'a' || c === 'b') {
      const goal = add(cell,'span',`goal is-${c}`);
      docks[c === 'a' ? 0 : 1] = goal; add(goal,'b','',c);
    }
  });
  board.append(...tokens.map(t => t.el));
  const c = chapterOf(route);
  $('map-chapter').textContent = `${c+1}장 / ${chapters[c][1]} / ${route%20+1}·20`;
  $('map-title').textContent = `${num(route)} · ${l.name}`;
  $('difficulty').textContent = `최단 ${l.min}회 · 여유 +${l.limit-l.min}회`;
}
function target(p) {
  const a = A(p), b = B(p), shift = a === b ? 24 : 0, scale = shift ? .72 : 1;
  return [x(a)*100-shift,y(a)*100,scale,x(b)*100+shift,y(b)*100,scale];
}
function paint(values) {
  pose = values;
  tokens.forEach(({el,bot},i) => {
    const j = i*3;
    el.style.transform = `translate(${values[j]}%,${values[j+1]}%)`;
    bot.style.transform = `scale(${values[j+2]})`;
  });
}
function snap() { motion = null; paint(target(state.p)); }
function animate(now) {
  if (!motion) return;
  const t = reduced.matches ? 1 : Math.max(0,Math.min(1,(now-motion.start)/135));
  const ease = 1-(1-t)**3;
  paint(t === 1 ? motion.to : motion.from.map((n,j) => n+(motion.to[j]-n)*ease));
  if (t === 1) motion = null;
}
const clock = $('clock');
function showTime(now = performance.now()) {
  const s = Math.floor((elapsed+(since === null ? 0 : Math.max(0,now-since)))/1000);
  if (s === seconds) return;
  seconds = s; clock.textContent = [Math.floor(s/60),s%60].map(n => String(n).padStart(2,'0')).join(':');
}
function stop(now) {
  if (since !== null) elapsed += Math.max(0,now-since);
  since = null;
  if (timer !== null) { clearInterval(timer); timer = null; }
  showTime(now);
}
function startClock() {
  if (since !== null || document.hidden) return;
  since = performance.now();
  timer = setInterval(() => showTime(),200);
}
function clearFlash() {
  flashUntil = null;
  tokens.forEach(({el}) => el.removeAttribute('data-blocked'));
  buttons.forEach(b => b.classList.remove('pressed'));
}
function schedule() {
  if (frameId === null && !document.hidden && (motion || flashUntil !== null)) frameId = requestAnimationFrame(frame);
}
function frame(now) {
  frameId = null;
  if (document.hidden) return;
  animate(now);
  if (flashUntil !== null && now >= flashUntil) clearFlash();
  schedule();
}
function cancelFrame() {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
}
function render() {
  const {phase,l,left,p} = state, a = A(p), b = B(p), ga = A(l.goal), gb = B(l.goal);
  $('left').textContent = left; $('meter-fill').style.width = `${left/l.limit*100}%`;
  $('mission').dataset.state = $('phase').dataset.state = phase;
  $('phase').textContent = {intro:'대기 중',play:'배달 중',win:'성공',loss:'실패'}[phase];
  board.setAttribute('aria-label',`5행 5열. A ${coord(a)}, B ${coord(b)}. 목적지 a ${coord(ga)}, b ${coord(gb)}. 벽: ${walls.join(', ') || '없음'}.`);
  docks[0].toggleAttribute('data-arrived',a === ga); docks[1].toggleAttribute('data-arrived',b === gb);
  buttons.forEach(b => { b.disabled = phase !== 'play'; });
  start.textContent = phase === 'intro' ? '시작' : '다시 시작'; next.hidden = phase !== 'win' || route === size-1;
  const c = chapterOf(route), chapterEnd = (route+1)%20 === 0;
  next.textContent = chapterEnd ? `다음 장 →` : '다음 퀘스트 →';
  $('headline').textContent = {intro:'배달 준비',play:'야간 배달 중',win:`배달 성공 · ${score(state)}점`,loss:'배달 실패 · 0점'}[phase];
  const winNote = route === size-1 ? '100/100, 새벽 배달 완주!' : chapterEnd ? `${c+1}장 완료 · 다음 장이 열렸어요.` : `다음 퀘스트 ${num(route+1)}`;
  const tip = chapters[c][2], text = {
    intro:`이동 제한 ${l.limit}회. ${tip}`,
    play:'방향키 또는 화면 버튼 · 움직이면 1회 차감',
    win:`${score(state) === optimal(route) ? '최단 도장 ★' : '배달 도장 ✓'} · ${newStamp ? `${chapters[c][3]} 획득! ` : ''}${winNote}`,
    loss:`이동 기회 ${l.limit}회를 모두 썼어요. ${tip}`
  }[phase];
  if (detail.textContent !== text) detail.textContent = text;
}
function reset(phase) {
  cancelFrame(); clearFlash(); stop(performance.now());
  state = fresh(levels[route],phase); newStamp = false; elapsed = 0;
  if (phase === 'play') startClock();
  snap(); render(); showTime();
}
function select(i,phase) {
  route = i; chapter = chapterOf(i); build(levels[i]); reset(phase); renderPicker();
}
function focus(el) {
  el.focus({preventScroll:true});
  const box = el.getBoundingClientRect();
  if (box.top < 0 || box.bottom > document.documentElement.clientHeight) el.scrollIntoView({block:'nearest'});
}
function move(d) {
  if (document.hidden || state.phase !== 'play') return;
  const now = performance.now(), after = turn(state,d);
  clearFlash(); buttons[d].classList.add('pressed');
  tokens.forEach(({el},i) => { const get = i ? B : A; el.toggleAttribute('data-blocked',get(state.p) === get(after.p)); });
  flashUntil = now+240;
  if (after === state) { detail.textContent = '둘 다 막혔어요. 횟수는 그대로예요.'; schedule(); return; }
  const focused = document.activeElement;
  state = after;
  if (reduced.matches) snap();
  else { animate(now); motion = {start:now,from:pose,to:target(state.p)}; }
  if (state.phase !== 'play') stop(now);
  if (won(state) && score(state) > best[route]) {
    if (!best[route]) { count++; newStamp = count%20 === 0; }
    best[route] = score(state); save(); renderPicker();
  }
  render(); schedule();
  if (state.phase !== 'play' && (buttons.includes(focused) || focused === document.body)) focus(next.hidden ? start : next);
}
start.onclick = () => {
  if (document.hidden) return;
  picker.open = false; reset('play'); focus(buttons[2]);
};
next.onclick = () => {
  if (!won(state) || route === size-1 || route+1 > unlocked() || document.hidden) return;
  picker.open = false;
  const boundary = (route+1)%20 === 0;
  select(route+1,boundary ? 'intro' : 'play'); focus(boundary ? start : buttons[2]);
};
buttons.forEach((b,d) => { b.onclick = () => move(d); });
window.addEventListener('keydown',e => {
  const d = keys.indexOf(e.key);
  if (e.defaultPrevented || state.phase !== 'play' || (picker.open && picker.contains(e.target)) || d < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); if (!e.repeat) move(d);
});
document.addEventListener('visibilitychange',() => {
  if (document.hidden) { cancelFrame(); stop(performance.now()); clearFlash(); snap(); }
  else if (state.phase === 'play') startClock();
});
select(route,'intro'); window.gameReady = true;
})();
