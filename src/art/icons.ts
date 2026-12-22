import { outline, type Frame } from './pixels';

/** 11x11 icons for upgrade cards, one per weapon and passive. */
const icon = (...rows: string[]): Frame[] => {
  const blank = '.'.repeat(11);
  return [outline([blank, ...rows.map((r) => `.${r}.`), blank], 'k')];
};

export const iconSheets: Record<string, Frame[]> = {
  'icon-spark': icon('.........', '....y....', '..zyxy...', '.zyxwwxy.', 'zyxwwwwxy', '.zyxwwxy.', '..zyxy...', '....y....', '.........'),
  'icon-blade': icon('......ww.', '.....wwG.', '....wwG..', '...wwG...', '..wwG....', 'l.wG.....', '.ll......', '.lll.....', 'l..l.....'),
  'icon-moths': icon('....G....', '...gGg...', '....g....', '.........', '.G.....G.', 'gGg...gGg', '.g.....g.', '.........', '.........'),
  'icon-bell': icon('....g....', '...gGg...', '..gGGGg..', '..gGwGg..', '..gGGGg..', '.gGGGGGg.', 'ggggggggg', '....l....', '.........'),
  'icon-flask': icon('...lll...', '....e....', '....e....', '...eee...', '..eggge..', '.egGGgge.', '.eggggge.', '..eeeee..', '.........'),
  'icon-shard': icon('....w....', '...wxx...', '...wxxx..', '..wxxxy..', '..wxxyy..', '.wxxyyz..', '.wxyyzz..', '..yzz....', '.........'),
  'icon-arc': icon('.....wx..', '....wx...', '...wx....', '..wwwx...', '....wx...', '...wx....', '..wx.....', '.wx......', '.........'),
  'icon-hook': icon('..wwww...', '.we..ee..', '.e....e..', '......e..', '.....ee..', '....ll...', '...ll....', '..ll.....', '.ll......'),
  'icon-soot': icon('.........', '....g....', '...gGg...', '..SgGgS..', '.SSggSS..', '.........', '.g...g...', 'gGg.gGg..', '.g...g...'),
  'icon-turret': icon('...lll...', '..lgGgl..', '..gGwGg..', '..lgGgl..', '...lll...', '....l....', '....l....', '...lll...', '..lllll..'),
  'icon-oil': icon('....g....', '...gg....', '...gGg...', '..gGGgg..', '.gGGGggg.', '.gGwGggg.', '.ggGggll.', '..ggggl..', '...lll...'),
  'icon-match': icon('......gG.', '.....gGg.', '.....Gg..', '.....l...', '....l....', '...l.....', '..l......', '.l.......', 'l........'),
  'icon-wick': icon('....g....', '...gGg...', '...gGg...', '....l....', '..wwwww..', '..wsssw..', '..wsssw..', '..wsssw..', '.lllllll.'),
  'icon-glass': icon('...eee...', '..eyyye..', '.eywwyye.', '.eywyyye.', '.eyyyyye.', '..eyyye..', '...eee...', '......ll.', '.......ll'),
  'icon-magnet': icon('.ee...ee.', '.ww...ww.', '.TT...TT.', '.TT...TT.', '.TT...TT.', '.TTt.tTT.', '..TTTTT..', '...ttt...', '.........'),
  'icon-bellows': icon('.........', 'll.......', '.llSS....', '..SSSS.x.', '..SSSSl.x', '..SSSS.x.', '.llSS....', 'll.......', '.........'),
  'icon-clover': icon('..nn.nn..', '.nnnnnnn.', '.nnnNnnn.', '..nnNnn..', '.nnnNnnn.', '.nnnNnnn.', '..nn.Nn..', '......N..', '.......N.'),
  'icon-boots': icon('..lll....', '..lSl....', '..lSl....', '..lSl....', '..lSll...', '..lSSll..', '.llSSSSl.', '.lllllll.', '.kk..kkk.'),
  'icon-bread': icon('.........', '...SSS...', '.SSsssSS.', 'SssSssSsS', 'SsSssSssS', 'SSSSSSSSS', '.lllllll.', '.........', '.........'),
  'icon-twin': icon('.........', '.g....g..', '.gg...gg.', 'gGg..gGg.', 'gGGg.gGGg', 'gGwg.gGwg', '.gg...gg.', '.ll...ll.', '.........'),
};
