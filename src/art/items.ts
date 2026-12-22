import { outline, type Frame } from './pixels';

const one = (rows: Frame, edge = 'k'): Frame[] => [outline(rows.map((r) => `.${r}.`).concat('.'.repeat(rows[0].length + 2)), edge)];
const pad = (rows: Frame): Frame => ['.'.repeat(rows[0].length), ...rows];
const icon = (rows: Frame, edge = 'k'): Frame[] => one(pad(rows), edge);

/** Weapon effects, pickups and the beacon. */
export const itemSheets: Record<string, Frame[]> = {
  moth: icon(['..lll..', 'x.lgl.x', 'xxgGgxx', '.xGwGx.', '..gGg..', '..lll..']),
  flask: icon(['.ll.', '.ee.', 'eggS', 'gGgS', '.SS.']),
  shard: icon(['...w...', '..wxx..', '.wxxxy.', 'wxxyyyz', '...yz..']),
  hook: icon(['.wwwww..', 'wee..ee.', 'e.....e.', '......e.', '.....ee.', '...lll..', '..ll....', '.ll.....']),
  ember: [outline(['..........', '....g.....', '...gGg....', '..SgGgS...', '.SSggSSS..', '..llSll...'], 'k'),
    outline(['..........', '.....g....', '...ggG....', '..SGggS...', '.SSSggSS..', '..llSll...'], 'k')],
  turret: icon(['..lll..', '.lgGgl.', '.gGwGg.', '.lgGgl.', '..lll..', '...l...', '...l...', '..lll..', '.lllll.']),
  enemyshot: icon(['.mm.', 'mwwm', 'mwwm', '.mm.']),
  coin: icon(['.ggg.', 'gGGgg', 'gGggl', 'gGggl', 'ggggl', '.lll.']),
  food: icon(['...n....', '..SSSS..', '.SsssSS.', 'SssSssSS', 'SSSSSSSS', '.llllll.']),
  chest: icon(['.llllllllll.', 'lHHHHHHHHHHl', 'lHHHHHHHHHHl', 'ggggggGGgggg', 'llllllGGllll', 'lHHHHHggHHHl', 'lHHHHHHHHHHl', 'llllllllllll'], 'g'),
  beacon: [0, 1].map((lit) => {
    const flame = lit ? ['..gGGg..', '.gGwwGg.', '.gGwwGg.', '..gGGg..'] : ['..cccc..', '.caaaac.', '.caaaac.', '..cccc..'];
    return outline([...'.'.repeat(1)].map(() => '..........').concat(
      ['...llll...'], flame.map((r) => `.${r}.`), ['...llll...'],
      Array<string>(8).fill('....ll....'), ['...llll...', '..llllll..', '..........']), lit ? 'G' : 'd');
  }),
};
