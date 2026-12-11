// Joy-Con button → robot action tables shown in the network workspace.
// `pad` is the value reported by GET /api/joycon for the matching view.
export const JOYCON_VIEWS = [
  {
    id: 'dual', pad: 'dual', zh: '双手柄', en: 'Dual',
    controls: [
      { id: 'B', zh: '坐下/站立', en: 'Sit ↔ stand' },
      { id: 'X', zh: '地面拾取', en: 'Ground pick' },
      { id: 'Y', zh: '左转（头部模式下也可用）', en: 'Turn left (also in head mode)' },
      { id: 'A', zh: '右转（头部模式下也可用）', en: 'Turn right (also in head mode)' },
      { id: 'L', zh: '左踢', en: 'Left kick' },
      { id: 'R', zh: '右踢', en: 'Right kick' },
      { id: 'ZL', zh: '张嘴（按住）', en: 'Mouth open (hold)' },
      { id: 'dpad', zh: '前后/平移 0.15 m/s', en: 'Walk / strafe 0.15 m/s' },
      { id: 'left-stick', zh: '前后行走 / 左右平移（头部模式：相对视线方向）', en: 'Walk / strafe (head mode: relative to the view)' },
      { id: 'right-stick', zh: '转向（头部模式：瞄准头部，身体跟随）', en: 'Turn (head mode: aim head, body follows)' },
      { id: 'minus', zh: 'Select：初始化/切换策略', en: 'Select: initialize / toggle policy' },
      { id: 'plus', zh: 'Start：启动（长按3秒休息）', en: 'Start (hold 3 s: rest)' },
      { id: 'minus-plus', zh: '− 与 + 同按：切换头部（瞄准）模式', en: '− and + together: toggle head (aim) mode' },
      { id: 'ZR', zh: '未使用', en: 'Unused', unused: true },
      { id: 'home', zh: '未使用', en: 'Unused', unused: true },
      { id: 'capture', zh: '未使用', en: 'Unused', unused: true },
    ],
  },
  {
    id: 'single-left', pad: 'single_l', zh: '左手柄横握', en: 'Single Left (sideways)',
    note: { zh: '此模式不支持张嘴和右摇杆功能', en: 'Mouth and right stick are unavailable in this mode' },
    controls: [
      { id: 'left', zh: '坐下/站立', en: 'Sit ↔ stand' },
      { id: 'right', zh: '地面拾取', en: 'Ground pick' },
      { id: 'up', zh: '左转', en: 'Turn left' },
      { id: 'down', zh: '右转', en: 'Turn right' },
      { id: 'SL', zh: '左踢', en: 'Left kick' },
      { id: 'SR', zh: '右踢', en: 'Right kick' },
      { id: 'minus', zh: 'Start：启动', en: 'Start' },
      { id: 'capture', zh: 'Select：初始化/切换策略', en: 'Select: initialize / toggle policy' },
      { id: 'stick', zh: '行走', en: 'Walk' },
    ],
  },
];
