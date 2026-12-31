/* NOVA Draw · 演示数据与全局配置 */
(function () {
  'use strict';

  /* 演示名单：姓名、部门。编号会按顺序自动生成。 */
  const SAMPLE_PEOPLE = [
    ['沈星遥', '产品中心'],
    ['林知夏', '研发中心'],
    ['周予安', '设计中心'],
    ['顾清和', '市场中心'],
    ['江晚晴', '品牌中心'],
    ['许嘉木', '运营中心'],
    ['苏念', '客户成功'],
    ['陆景行', '数据智能'],
    ['唐心怡', '商业化'],
    ['宋云舟', '财务中心'],
    ['温以宁', '人力资源'],
    ['陈星河', '供应链'],
    ['何沐阳', '法务合规'],
    ['姜南乔', '战略投资'],
    ['谢听澜', '产品中心'],
    ['季明澈', '研发中心'],
    ['叶知秋', '设计中心'],
    ['白若溪', '市场中心'],
    ['程亦辰', '品牌中心'],
    ['夏栀', '运营中心'],
    ['孟书瑶', '客户成功'],
    ['韩序', '数据智能'],
    ['秦朗', '商业化'],
    ['方予', '财务中心'],
    ['梁书言', '人力资源'],
    ['乔安', '供应链'],
    ['杜若', '法务合规'],
    ['贺知远', '战略投资'],
    ['高言蹊', '产品中心'],
    ['罗一舟', '研发中心'],
    ['魏舒', '设计中心'],
    ['邱月白', '市场中心'],
    ['蒋予欢', '品牌中心'],
    ['邵青禾', '运营中心'],
    ['姚星野', '客户成功'],
    ['谭嘉树', '数据智能'],
    ['余念初', '商业化'],
    ['袁清歌', '财务中心'],
    ['卢予宁', '人力资源'],
    ['蔡思齐', '供应链'],
    ['丁一诺', '法务合规'],
    ['任知行', '战略投资'],
    ['石见微', '产品中心'],
    ['金可欣', '研发中心'],
    ['戴予希', '设计中心'],
    ['贾云舒', '市场中心'],
    ['韦子衿', '品牌中心'],
    ['傅斯年', '运营中心'],
    ['邹雨桐', '客户成功'],
    ['熊小满', '数据智能'],
    ['金若琳', '商业化'],
    ['潘朵', '财务中心'],
    ['范书意', '人力资源'],
    ['彭一航', '供应链'],
    ['鲁思源', '法务合规'],
    ['马思远', '战略投资'],
    ['侯明轩', '产品中心'],
    ['胡念慈', '研发中心'],
    ['汪南星', '设计中心'],
    ['龚夏至', '市场中心'],
    ['陶然', '品牌中心'],
    ['黎清越', '运营中心'],
    ['薛予桐', '客户成功'],
    ['闫冬阳', '数据智能'],
    ['段云起', '商业化'],
    ['雷鸣', '财务中心'],
    ['郑好', '人力资源'],
    ['史静姝', '供应链'],
    ['龙川', '法务合规'],
    ['万青', '战略投资'],
    ['顾北辰', '产品中心'],
    ['武悦', '研发中心'],
    ['钱思琪', '设计中心'],
    ['汤沐言', '市场中心'],
    ['尹初夏', '品牌中心'],
    ['易星辰', '运营中心'],
    ['常安', '客户成功'],
    ['赖清欢', '数据智能'],
    ['龚小鹿', '商业化'],
    ['文静', '财务中心'],
    ['庞博', '人力资源'],
    ['樊星', '供应链'],
    ['兰亭', '法务合规'],
    ['殷悦', '战略投资'],
    ['施予', '产品中心'],
    ['陶知微', '研发中心'],
    ['柏舟', '设计中心'],
    ['水清浅', '市场中心']
  ];

  /* 奖项主题色：颜色键保存在数据中，实际色值只从这里读取。 */
  const PRIZE_COLORS = {
    mint: { label: '星云青', hex: '#5EEAD4', second: '#C9FFF7', rgb: '94 234 212' },
    sky: { label: '电光蓝', hex: '#6BB8FF', second: '#CBE9FF', rgb: '107 184 255' },
    violet: { label: '脉冲紫', hex: '#AF96FF', second: '#E5DCFF', rgb: '175 150 255' },
    amber: { label: '琥珀金', hex: '#FFBE63', second: '#FFE7BB', rgb: '255 190 99' },
    gold: { label: '鎏金', hex: '#FFD46B', second: '#FFF1BC', rgb: '255 212 107' },
    rose: { label: '星莓红', hex: '#FF88A3', second: '#FFD3DE', rgb: '255 136 163' }
  };

  const DEFAULT_PRIZES = [
    { id: 'prize-lucky', name: '幸运奖', total: 20, batch: 5, color: 'mint' },
    { id: 'prize-third', name: '三等奖', total: 10, batch: 5, color: 'sky' },
    { id: 'prize-second', name: '二等奖', total: 5, batch: 5, color: 'violet' },
    { id: 'prize-first', name: '一等奖', total: 2, batch: 2, color: 'amber' },
    { id: 'prize-grand', name: '特等奖', total: 1, batch: 1, color: 'gold' }
  ];

  const LIMITS = {
    participants: 5000,
    prizes: 30,
    nameLength: 24,
    deptLength: 30,
    noLength: 20,
    prizeNameLength: 20,
    eventTitleLength: 24,
    eventEditionLength: 32,
    maxBatch: 20,
    maxPrizeTotal: 999
  };

  function buildDefaultState() {
    const participants = SAMPLE_PEOPLE.map(function (row, index) {
      const serial = String(index + 1).padStart(3, '0');
      return {
        id: 'p-' + serial,
        no: 'N' + serial,
        name: row[0],
        dept: row[1]
      };
    });

    return {
      version: 1,
      event: {
        title: '星核之夜',
        edition: '2026 ANNUAL GALA'
      },
      participants: participants,
      prizes: DEFAULT_PRIZES.map(function (prize) {
        return { id: prize.id, name: prize.name, total: prize.total, batch: prize.batch, color: prize.color };
      }),
      activePrizeId: DEFAULT_PRIZES[0].id,
      history: [],
      settings: {
        sound: true,
        ambient: false,
        volume: 70,
        allowRepeat: false,
        hostMode: true
      },
      ui: {
        mode: 'idle',
        lastRoundId: null
      }
    };
  }

  window.NovaData = {
    SAMPLE_PEOPLE: SAMPLE_PEOPLE,
    PRIZE_COLORS: PRIZE_COLORS,
    PRIZE_COLOR_KEYS: Object.keys(PRIZE_COLORS),
    DEFAULT_PRIZES: DEFAULT_PRIZES,
    LIMITS: LIMITS,
    buildDefaultState: buildDefaultState
  };
})();
