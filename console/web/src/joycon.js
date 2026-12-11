import { JOYCON_VIEWS } from './joycon-mapping.js';
import { getLanguage, onLanguageChange, setLocalizedText } from '../../../webpadd/web/language.js';

const MAC = /^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i;
const PAIR_SECONDS = 60;
const BATTERY = { Full: '电量满', High: '电量高', Normal: '电量正常', Low: '电量低', Critical: '电量极低' };
const STATE = { offline: '离线', waiting: '等待手势', single: '单手柄', dual: '双手柄' };
const PAD = { single_l: '左手柄单手模式已启用', single_r: '右手柄单手模式已启用', dual: '双手柄已启用' };
const WAITING = '等待手势：单手柄按 ZL+L（或 ZR+R），双手柄两侧各按一个扳机';

// Drawing coordinates for the 800×320 mapping illustration. A callout runs from
// its control `at` to `to`; `text` places the label beside the line end.
const LEFT = { fill: 'var(--chart-yaw)' }, RIGHT = { fill: 'var(--red)' };
const VIEW_SHAPES = {
  dual: {
    bodies: [{ x: 270, y: 70, w: 80, h: 240, ...LEFT }, { x: 450, y: 70, w: 80, h: 240, ...RIGHT }],
    rails: [{ x: 350, y: 90, w: 4, h: 200 }, { x: 446, y: 90, w: 4, h: 200 }],
    shapes: [
      { kind: 'bar', x: 282, y: 42, w: 56, h: 10, label: 'ZL' }, { kind: 'bar', x: 276, y: 57, w: 68, h: 10, label: 'L' },
      { kind: 'bar', x: 462, y: 42, w: 56, h: 10, label: 'ZR' }, { kind: 'bar', x: 456, y: 57, w: 68, h: 10, label: 'R' },
      { kind: 'bar', x: 351, y: 104, w: 6, h: 24, label: '' }, { kind: 'bar', x: 351, y: 252, w: 6, h: 24, label: '' },
      { kind: 'bar', x: 443, y: 104, w: 6, h: 24, label: '' }, { kind: 'bar', x: 443, y: 252, w: 6, h: 24, label: '' },
      { kind: 'button', x: 332, y: 90, r: 6, label: '−' }, { kind: 'button', x: 468, y: 90, r: 6, label: '+' },
      { kind: 'stick', x: 310, y: 130 }, { kind: 'stick', x: 490, y: 205 },
      { kind: 'button', x: 310, y: 183, r: 9, label: '▲' }, { kind: 'button', x: 310, y: 227, r: 9, label: '▼' },
      { kind: 'button', x: 288, y: 205, r: 9, label: '◀' }, { kind: 'button', x: 332, y: 205, r: 9, label: '▶' },
      { kind: 'button', x: 490, y: 108, r: 9, label: 'X' }, { kind: 'button', x: 468, y: 130, r: 9, label: 'Y' },
      { kind: 'button', x: 512, y: 130, r: 9, label: 'A' }, { kind: 'button', x: 490, y: 152, r: 9, label: 'B' },
      { kind: 'bar', x: 314, y: 262, w: 12, h: 12, label: '' }, { kind: 'button', x: 480, y: 268, r: 6, label: '' },
    ],
    callouts: {
      ZL: { at: [282, 47], to: [236, 40], text: 'end' }, L: { at: [276, 62], to: [236, 64], text: 'end' },
      minus: { at: [332, 90], to: [236, 90], text: 'end' }, 'left-stick': { at: [310, 130], to: [236, 130], text: 'end' },
      dpad: { at: [288, 205], to: [236, 205], text: 'end' }, capture: { at: [320, 268], to: [236, 270], text: 'end' },
      ZR: { at: [518, 47], to: [564, 40], text: 'start' }, R: { at: [524, 62], to: [564, 64], text: 'start' },
      plus: { at: [468, 90], to: [564, 88], text: 'start' }, X: { at: [490, 108], to: [564, 112], text: 'start' },
      A: { at: [512, 130], to: [564, 136], text: 'start' }, Y: { at: [468, 130], to: [564, 160], text: 'start' },
      B: { at: [490, 152], to: [564, 184], text: 'start' }, 'right-stick': { at: [490, 205], to: [564, 208], text: 'start' },
      home: { at: [480, 268], to: [564, 270], text: 'start' },
      'minus-plus': { at: [400, 89], to: [400, 24], text: 'above', bracket: [[338, 90], [462, 90]] },
    },
  },
  // Left Joy-Con turned sideways: rail on top, stick on the left.
  'single-left': {
    bodies: [{ x: 280, y: 110, w: 240, h: 80, ...LEFT }],
    rails: [{ x: 300, y: 106, w: 200, h: 4 }],
    shapes: [
      { kind: 'bar', x: 304, y: 99, w: 40, h: 8, label: 'SL' }, { kind: 'bar', x: 456, y: 99, w: 40, h: 8, label: 'SR' },
      { kind: 'button', x: 298, y: 128, r: 6, label: '−' }, { kind: 'bar', x: 494, y: 120, w: 12, h: 12, label: '' },
      { kind: 'stick', x: 340, y: 150 },
      { kind: 'button', x: 428, y: 150, r: 9, label: '◀' }, { kind: 'button', x: 450, y: 128, r: 9, label: '▲' },
      { kind: 'button', x: 472, y: 150, r: 9, label: '▶' }, { kind: 'button', x: 450, y: 172, r: 9, label: '▼' },
    ],
    callouts: {
      SL: { at: [324, 103], to: [324, 64], text: 'above' }, right: { at: [450, 128], to: [420, 44], text: 'above' },
      SR: { at: [476, 103], to: [520, 64], text: 'start' }, minus: { at: [298, 128], to: [236, 88], text: 'end' },
      capture: { at: [500, 126], to: [564, 92], text: 'start' }, stick: { at: [340, 150], to: [256, 232], text: 'end' },
      up: { at: [428, 150], to: [376, 248], text: 'below' }, left: { at: [450, 172], to: [450, 230], text: 'below' },
      down: { at: [472, 150], to: [540, 232], text: 'start' },
    },
  },
};

const SVG_NS = 'http://www.w3.org/2000/svg';
function svg(tag, attributes = {}, text) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text != null) node.textContent = text;
  return node;
}

export function renderMapping(view, language) {
  const geometry = VIEW_SHAPES[view.id];
  const root = svg('svg', { viewBox: '0 0 800 320', role: 'img', 'aria-label': language === 'en' ? `${view.en} Joy-Con mapping` : `${view.zh}按键映射` });
  for (const body of geometry.bodies) {
    root.append(svg('rect', { x: body.x, y: body.y, width: body.w, height: body.h, rx: 34, fill: body.fill, 'fill-opacity': .18, stroke: body.fill, 'stroke-width': 2 }));
  }
  for (const rail of geometry.rails) root.append(svg('rect', { x: rail.x, y: rail.y, width: rail.w, height: rail.h, rx: 2, class: 'joycon-rail' }));
  const labels = [];
  for (const control of view.controls) {
    const callout = geometry.callouts[control.id];
    if (!callout) continue;
    const [ax, ay] = callout.at, [lx, ly] = callout.to;
    const muted = control.unused ? ' joycon-unused' : '';
    if (callout.bracket) {
      const [[x1, y1], [x2, y2]] = callout.bracket;
      root.append(svg('polyline', { points: `${x1},${y1} ${ax},${ay} ${x2},${y2}`, class: `joycon-leader joycon-bracket${muted}` }));
    }
    root.append(svg('line', { x1: ax, y1: ay, x2: lx, y2: ly, class: `joycon-leader${muted}` }));
    const [x, y, anchor] = { end: [lx - 4, ly + 4, 'end'], start: [lx + 4, ly + 4, 'start'],
      above: [lx, ly - 4, 'middle'], below: [lx, ly + 12, 'middle'] }[callout.text];
    labels.push(svg('text', { x, y, 'text-anchor': anchor, class: `joycon-label${muted}` }, control[language === 'en' ? 'en' : 'zh']));
  }
  for (const shape of geometry.shapes) {
    if (shape.kind === 'stick') {
      root.append(svg('circle', { cx: shape.x, cy: shape.y, r: 18, class: 'joycon-control' }),
        svg('circle', { cx: shape.x, cy: shape.y, r: 11, class: 'joycon-stick-top' }));
      continue;
    }
    const [cx, cy] = shape.kind === 'bar' ? [shape.x + shape.w / 2, shape.y + shape.h / 2] : [shape.x, shape.y];
    root.append(shape.kind === 'bar'
      ? svg('rect', { x: shape.x, y: shape.y, width: shape.w, height: shape.h, rx: Math.min(5, shape.h / 2), class: 'joycon-control' })
      : svg('circle', { cx, cy, r: shape.r, class: 'joycon-control' }));
    if (shape.label) root.append(svg('text', { x: cx, y: cy + 3.5, 'text-anchor': 'middle', class: 'joycon-glyph' }, shape.label));
  }
  root.append(...labels);
  return root;
}

export function createJoyconControls({ request, confirmAction, toast, supported }) {
  const element = id => document.getElementById(`joycon-${id}`);
  let active = false;
  let timer, countdown;
  let updating = false;
  let operation = false;
  let generation = 0;
  let lastError = '';
  let pad = 'none';
  let shownView = JOYCON_VIEWS[0].id;
  const current = value => active && generation === value;

  function renderMappingView() {
    const language = getLanguage();
    const tabs = JOYCON_VIEWS.map(view => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(view.id === shownView));
      tab.classList.toggle('joycon-tab-live', view.pad === pad);
      tab.textContent = view[language === 'en' ? 'en' : 'zh'];
      if (view.pad === pad) {
        const badge = document.createElement('span');
        badge.className = 'badge valid';
        badge.textContent = language === 'en' ? 'Active' : '使用中';
        tab.append(badge);
      }
      tab.addEventListener('click', () => { shownView = view.id; renderMappingView(); });
      return tab;
    });
    element('tabs').replaceChildren(...tabs);
    const view = JOYCON_VIEWS.find(item => item.id === shownView);
    const note = view.note ? [Object.assign(document.createElement('p'), { className: 'network-empty', textContent: view.note[language === 'en' ? 'en' : 'zh'] })] : [];
    element('mapping').replaceChildren(renderMapping(view, language), ...note);
  }
  onLanguageChange(renderMappingView);
  renderMappingView();

  function setText(parent, className, text) {
    let node = parent.querySelector(`.${className}`);
    if (!node) parent.append(node = Object.assign(document.createElement('span'), { className }));
    node.hidden = !text;
    setLocalizedText(node, text);
  }

  function renderJoycons(joycons) {
    const list = element('list');
    const previous = new Map([...list.children].map(row => [row.dataset.address, row]));
    joycons.forEach((joycon, index) => {
      let row = previous.get(joycon.address);
      if (!row) {
        row = document.createElement('div');
        row.className = 'joycon-row';
        row.dataset.address = joycon.address;
        const side = document.createElement('b');
        side.className = 'joycon-side';
        const details = document.createElement('div');
        details.className = 'joycon-details';
        const name = document.createElement('strong');
        name.setAttribute('data-i18n-skip', '');
        const facts = document.createElement('span');
        facts.className = 'joycon-facts';
        details.append(name, facts);
        const reconnect = Object.assign(document.createElement('button'), { type: 'button', textContent: '重新连接' });
        reconnect.addEventListener('click', () => connect(row.dataset.address));
        const forgetButton = Object.assign(document.createElement('button'), { type: 'button', className: 'danger', textContent: '移除' });
        forgetButton.addEventListener('click', () => forget(row.dataset.address));
        row.append(side, details, reconnect, forgetButton);
      }
      previous.delete(joycon.address);
      const side = row.querySelector('.joycon-side');
      side.textContent = joycon.side === 'R' ? 'R' : 'L';
      side.dataset.side = side.textContent;
      row.querySelector('strong').textContent = joycon.name || 'Joy-Con';
      const facts = row.querySelector('.joycon-facts');
      setText(facts, 'joycon-address', joycon.address);
      setText(facts, 'joycon-connection', joycon.connected ? '已连接' : '未连接');
      setText(facts, 'joycon-battery', BATTERY[joycon.battery] || '');
      setText(facts, 'joycon-charging', joycon.charging ? '充电中' : '');
      setText(facts, 'joycon-state', STATE[joycon.state] || '');
      for (const button of row.querySelectorAll('button')) button.disabled = operation;
      if (list.children[index] !== row) list.insertBefore(row, list.children[index] || null);
    });
    for (const row of previous.values()) row.remove();
    element('empty').hidden = joycons.length > 0;
  }

  function renderPad(value, joycons) {
    const changed = value !== pad;
    pad = value;
    setLocalizedText(element('pad'), PAD[pad] || (joycons.some(joycon => joycon.connected) ? WAITING : '未连接手柄'));
    element('right-note').classList.toggle('joycon-note-live', pad === 'single_r');
    if (!changed) return;
    shownView = JOYCON_VIEWS.find(view => view.pad === pad)?.id || shownView;
    renderMappingView();
  }

  async function refresh() {
    if (!active || updating) return;
    const requestGeneration = generation;
    updating = true;
    try {
      const status = await request('joycon');
      if (!current(requestGeneration)) return;
      lastError = '';
      const joycons = Array.isArray(status.joycons) ? status.joycons : [];
      renderJoycons(joycons);
      renderPad(status.pad, joycons);
    } catch (error) {
      if (current(requestGeneration)) {
        const text = `手柄状态读取失败：${error.message}`;
        if (text !== lastError) toast(text, true);
        lastError = text;
        element('pad').textContent = '--';
      }
    } finally {
      updating = false;
      if (active && requestGeneration !== generation) refresh();
    }
  }

  function busy(on) {
    operation = on;
    element('pair').disabled = on;
    for (const button of element('list').querySelectorAll('button')) button.disabled = on;
  }

  async function run(work) {
    if (!active || operation) return;
    const requestGeneration = generation;
    busy(true);
    try {
      await work(requestGeneration);
    } finally {
      busy(false);
      if (active) refresh();
    }
  }

  element('pair').addEventListener('click', () => run(async requestGeneration => {
    const deadline = performance.now() + PAIR_SECONDS * 1000;
    const tick = () => {
      element('countdown').textContent = `剩余 ${Math.max(0, Math.ceil((deadline - performance.now()) / 1000))} 秒`;
    };
    tick();
    countdown = setInterval(tick, 1000);
    element('pairing').hidden = false;
    try {
      const result = await request('joycon/pair', { seconds: PAIR_SECONDS });
      if (!current(requestGeneration)) return;
      if (result.paired) toast(result.side === 'R' ? '已配对右手柄' : result.side === 'L' ? '已配对左手柄' : '已配对手柄');
      else toast(`配对失败：${result.error || '未发现手柄'}`, true);
    } catch (error) {
      if (current(requestGeneration)) toast(`配对失败：${error.message}`, true);
    } finally {
      clearInterval(countdown);
      element('pairing').hidden = true;
    }
  }));

  function connect(address) {
    if (!MAC.test(address)) return;
    return run(async requestGeneration => {
      try {
        const result = await request('joycon/connect', { address });
        if (!current(requestGeneration)) return;
        if (result.connected) toast('手柄已连接');
        else toast(`重新连接失败：${result.error || '未知错误'}`, true);
      } catch (error) {
        if (current(requestGeneration)) toast(`重新连接失败：${error.message}`, true);
      }
    });
  }

  async function forget(address) {
    const requestGeneration = generation;
    if (!MAC.test(address) || !active || operation) return;
    if (!await confirmAction('移除手柄', '移除后需要重新配对才能使用此手柄。是否继续？') || !current(requestGeneration)) return;
    await run(async () => {
      try {
        const result = await request('joycon/forget', { address });
        if (!current(requestGeneration)) return;
        if (result.removed) toast('手柄已移除');
        else toast(`移除手柄失败：${result.error || '未知错误'}`, true);
      } catch (error) {
        if (current(requestGeneration)) toast(`移除手柄失败：${error.message}`, true);
      }
    });
  }

  return {
    setActive(value) {
      const next = value && supported();
      element('section').hidden = !supported();
      if (active === next) return;
      generation++;
      active = next;
      clearInterval(timer);
      if (active) {
        lastError = '';
        refresh();
        timer = setInterval(refresh, 3000);
      }
    },
  };
}
