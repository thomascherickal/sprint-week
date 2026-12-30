import { h, field, select } from '../core/dom.js';
import { clampMinutes } from '../rules/timer.js';

export function settingsScreen(ctx) {
  const { settings } = ctx.store.data;
  const set = (key, value) => ctx.store.update((d) => { d.settings[key] = value; });
  const minutes = (key, label) => field(label, h('input', {
    type: 'number', min: 5, max: 90, inputmode: 'numeric', value: settings[key],
    onchange: (e) => {
      e.target.value = clampMinutes(e.target.value, settings[key]);
      return set(key, Number(e.target.value));
    },
  }));
  const toggle = (key, label, onOn) => {
    const box = h('input', {
      type: 'checkbox', checked: settings[key],
      onchange: async () => {
        if (box.checked) await onOn?.();
        await set(key, box.checked);
      },
    });
    return h('label', { class: 'check' }, box, ` ${label}`);
  };
  return [
    h('h1', null, 'Settings'),
    h('section', { class: 'card' },
      field('Weeks start on', select(settings.weekStart, [[1, 'Monday'], [0, 'Sunday']], { onchange: (e) => set('weekStart', Number(e.target.value)) })),
      minutes('focus', 'Focus minutes'), minutes('rest', 'Rest minutes'), minutes('long', 'Long rest minutes, after four blocks')),
    h('section', { class: 'card' }, h('h2', null, 'When a timer ends'),
      toggle('sound', 'Play a short sound'),
      toggle('notify', 'Show a notification', () => ctx.win.Notification?.requestPermission()),
      h('p', { class: 'hint' }, 'An alert may not arrive if the browser is closed. The time is still right when you come back.')),
    h('p', null, h('a', { href: '#/data' }, 'Export, import or delete your data')),
  ];
}
