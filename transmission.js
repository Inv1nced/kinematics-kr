import { classTransmissions } from './practice.js';

const line = (id, color, q0, v0, q1, v1, show) => ({ id, color, q0, v0, q1, v1, show });
const marker = (id, q, v, show) => ({ id, q, v, show });
const ray = (id, v, color) => ({ id, v, color });
const stage = (title, story, formula, level) => ({ title, story, formula, level });

export const transmissions = [
  {
    id:'compound', title:'Две ступени, один общий вал', short:'Двухступенчатая',
    input:'Модуль обеих внешних пар m = 2 мм. Колёса 1, 2, 3, 4 имеют 24, 36, 24 и 48 зубьев соответственно. Колёса 2 и 3 жёстко сидят на общем валу. Колесо 1 вращается с частотой +60 об/мин.',
    target:'Найди i₁₄ и частоту n₄. Сверь знак и модуль двумя методами.',
    fields:[['i[14]',3,''],['n[4]',20,'об/мин']], result:'i[14] = +3; n[4] = +20 об/мин',
    algebra:[
      stage('Определи зацепления и общий вал','Между 1 и 2 внешнее зацепление. Между 3 и 4 тоже внешнее. Колёса 2 и 3 вращаются как одно целое.','n[2] = n[3]',1),
      stage('Найди отношения ступеней','У каждой внешней пары знак отрицательный: при взгляде с одной стороны ведомое колесо крутится навстречу ведущему.','i[12] = −36/24 = −1,5\ni[34] = −48/24 = −2',3),
      stage('Перемножь и найди обороты','Промежуточная частота сократится благодаря общему валу. Плюс у результата означает одинаковое направление колёс 1 и 4.','i[14] = i[12]i[34] = +3\nn[4] = n[1]/i[14] = 60/3 = +20 об/мин',5),
    ],
    graphic:[
      stage('Расставь точки в масштабе','Возьми 1 мм чертежа на 1 мм радиуса. По вертикали отложи расстояния вдоль линии центров. Начни с O₁, через 24 мм поставь A, затем через 36 мм O₂/O₃. От общего вала до B — 24 мм, от B до O₄ — 48 мм.','r[1]=24; r[2]=36; r[3]=24; r[4]=48 мм',0),
      stage('Почему здесь стрелка 36 мм','Нам нужно отношение скоростей. Для него достаточно выбрать удобную длину первой стрелки на бумаге. 36 мм взяли, чтобы расстояние от A до O₂ и длина стрелки совпали, тогда наклон линии колеса 2 по модулю равен 1. В полюсе A делительные окружности перекатываются с общей касательной скоростью. Поэтому из O₁ и O₂ проводим две прямые к одному концу стрелки A′.','AA′ = 36 мм на листе\nнаклон 2 = (0 − 36)/(60 − 24) = −1',1),
      stage('Перенеси наклон на колесо 3','У колёс 2 и 3 общий вал. На сводной оси O₂/O₃ совпадают, поэтому линия колеса 3 продолжает линию 2. На высоте B она даст скорость с противоположным знаком.','v[B] на чертеже = −36 × 24/36 = −24 мм',2),
      stage('Построй линию скоростей колеса 4','В O₄ скорость центра нулевая. Соедини его с концом стрелки B, общей для 3 и 4.','ℓ[4]: O[4] → конец v[B]',3),
      stage('Почему можно выбрать высоту 24 мм','Угловая скорость пропорциональна наклону, то есть горизонтальному смещению на единицу высоты. Переносим линии параллельно в один полюс Π, чтобы измерять их от общего нуля. На одной высоте все смещения сравнимы. 24 мм удобно взять равными O₁A. При высоте 12 мм каждый отрезок станет вдвое короче.','K = L × наклон\nПри L = 24 мм: K[1] = +36, K[2] = K[3] = −24, K[4] = +12 мм',4),
      stage('Раздели подписанные отрезки','Отрезки K₁ и K₄ лежат по одну сторону от 0. Оба умножились на одну и ту же высоту, поэтому высота сокращается в дроби. Если входные 36 мм соответствуют +60 об/мин, одному миллиметру плана соответствует 60/36 об/мин.','i[14] = (+36)/(+12) = +3\nn[4] = 60/3 = +20 об/мин',5),
    ],
    polarHeight:24, q:[['O₁',0],['A',24],['O₂/O₃',60],['B',84],['O₄',132]],
    markers:[marker('A',24,36,1),marker('B',84,-24,2)],
    lines:[line('1','blue',0,0,24,36,1),line('2','teal',24,36,60,0,1),line('3','teal',60,0,84,-24,2),line('4','ochre',84,-24,132,0,3)],
    rays:[ray('1',36,'blue'),ray('2/3',-24,'teal'),ray('4',12,'ochre')],
  },
  {
    id:'planet', title:'Планетарная передача с закреплённым венцом', short:'Планетарная',
    input:'Модуль m = 2 мм. Солнце 1 имеет 36 зубьев, сателлит 2 — 18, венец 3 — 72. Венец закреплён на стойке. Солнце вращается с частотой +120 об/мин, выход — водило H.',
    target:'Найди i₁H и частоту nH. Сверь ответ на плане угловых скоростей.',
    fields:[['i[1H]',3,''],['n[H]',40,'об/мин']], result:'i[1H] = +3; n[H] = +40 об/мин',
    algebra:[
      stage('Проверь, какие звенья неподвижны','Ось солнца на стойке. Венец закреплён полностью, значит n₃ = 0. Сателлит вращается вокруг своей оси и вместе с водилом обходит солнце.','r[1]+r[2] = 36+18 = 54 мм = r[3]−r[2]',0),
      stage('Мысленно пересядь на водило','В системе водила ось сателлита стоит на месте. Чтобы получить частоты в этой системе, из каждой абсолютной частоты вычти nH. Внешнее зацепление 1–2 даёт минус, внутреннее 2–3 плюс.','i[13] в системе H = (−18/36)(+72/18) = −2',2),
      stage('Реши уравнение Виллиса','Верни в выражение абсолютные частоты. У венца n₃ = 0. В знаменателе остаётся −nH. Умножь обе части на −nH и перенеси слагаемые.','(120 − n[H])/(0 − n[H]) = −2\n120 − n[H] = 2n[H] ⇒ n[H] = +40 об/мин',4),
      stage('Найди отношение входа к выходу','Солнце и водило вращаются в одном направлении. На один оборот водила приходятся три оборота солнца.','i[1H] = 120/40 = +3',5),
    ],
    graphic:[
      stage('Отложи радиусы и три точки','От общего центра O по вертикали отложи 36 мм до A (солнце–сателлит), 54 мм до B (ось сателлита), 72 мм до C (сателлит–венец). 1 мм расстояния на схеме соответствует 1 мм чертежа.','OA = 36; OB = 54; OC = 72 мм',0),
      stage('Задай скорость A и отметь нуль C','Нарисуй от A стрелку вправо длиной 36 мм. В точке C скорость равна нулю: она совпадает со скоростью закреплённого венца. Для солнца соедини O с концом стрелки A.','v[A] на чертеже = +36 мм; v[C] = 0',1),
      stage('Построй линию сателлита','У сателлита подвижная ось. Его линия скоростей проходит через конец стрелки A и через C, а не через ось B. На середине AC считай скорость B.','v[B] = (v[A]+v[C])/2 ⇒ +18 мм на чертеже',2),
      stage('Построй линию водила','В центре O скорость водила нулевая. В точке B водило и ось сателлита движутся вместе. Соедини O с концом стрелки B.','ℓ[H]: O → конец v[B]',3),
      stage('Построй план угловых скоростей','Из Π проведи параллели всем линиям. Выбери общую высоту L. Здесь 36 мм удобны, потому что OA тоже 36 мм на чертеже. Значения K измеряй от нуля вправо со знаком плюс и влево со знаком минус. Измени L и проверь, что отношение сохраняется.','При L = 36 мм: K[1] = +36, K[2] = −36, K[3] = 0, K[H] = +12 мм',4),
      stage('Сними передаточное отношение','Солнце и водило справа от нуля. Раздели их подписанные отрезки. Сателлит слева: его абсолютная частота отрицательная, хотя его ось обходит центр вместе с водилом.','i[1H] = (+36)/(+12) = +3\nn[H] = 120/3 = +40 об/мин',5),
    ],
    polarHeight:36, q:[['O',0],['A',36],['B',54],['C',72]],
    markers:[marker('A',36,36,1),marker('C',72,0,1),marker('B',54,18,2)],
    lines:[line('1','blue',0,0,36,36,1),line('2','teal',36,36,72,0,2),line('H','violet',0,0,54,18,3),line('3','ochre',0,0,72,0,1)],
    rays:[ray('1',36,'blue'),ray('2',-36,'teal'),ray('H',12,'violet'),ray('0/3',0,'ochre')],
  },
  {
    id:'row', title:'Три колеса на неподвижных осях', short:'Три внешних колеса',
    input:'m = 2 мм. Три внешних колеса стоят в ряд. Числа зубьев 20, 30 и 40. Вход 1 вращается с частотой +60 об/мин.',
    target:'Найди i₁₃ и n₃. На графике проследи, как меняется знак после каждого зацепления.',
    fields:[['i[13]',2,''],['n[3]',30,'об/мин']], result:'i[13] = +2; n[3] = +30 об/мин',
    algebra:[
      stage('Пройди от входа к выходу','У обеих пар внешнее зацепление. Угловая скорость промежуточного колеса в числителе и знаменателе сокращается.','i[13] = i[12]i[23] = (−30/20)(−40/30) = +2',3),
      stage('Раздели частоту на отношение','Два минуса дали плюс. Колесо 3 вращается в направлении колеса 1, но вдвое медленнее.','n[3] = +60/(+2) = +30 об/мин',5),
    ],
    graphic:[
      stage('Разметь ось колёс','Иди вверх вдоль линии центров. От O₁ до A — 20 мм, от A до O₂ — 30 мм, от O₂ до B — ещё 30 мм, от B до O₃ — 40 мм.','O[1]A = 20; AO[2] = O[2]B = 30; BO[3] = 40 мм',0),
      stage('Построй линии колёс 1 и 2','Из A проведи 30 мм вправо в масштабе скоростей. Соедини конец стрелки с O₁ и O₂.','v[A] на чертеже = +30 мм',1),
      stage('Дострой линию колеса 3','Продолжи линию 2 через O₂ до высоты B. Здесь скорость равна −30 мм на чертеже, потому что расстояния до O₂ одинаковы. Соедини конец стрелки B с центром O₃.','v[B] на чертеже = −30 мм',3),
      stage('Перенеси наклоны к полюсу Π','На горизонтали в 20 мм от Π линии дают отрезки +30, −20 и +15 мм.','K[1]=+30; K[2]=−20; K[3]=+15 мм',4),
      stage('Сними ответ','Раздели подписанные отрезки входа и выхода.','i[13] = 30/15 = +2; n[3] = +30 об/мин',5),
    ],
    polarHeight:20, q:[['O₁',0],['A',20],['O₂',50],['B',80],['O₃',120]],
    markers:[marker('A',20,30,1),marker('B',80,-30,2)],
    lines:[line('1','blue',0,0,20,30,1),line('2','teal',20,30,80,-30,1),line('3','ochre',80,-30,120,0,3)],
    rays:[ray('1',30,'blue'),ray('2',-20,'teal'),ray('3',15,'ochre')],
  },
  ...classTransmissions,
];

const defaultReference=(item)=>item.markers.find(mark=>mark.id===(item.reference??'A')&&mark.v!==0);
export const planReference=(item)=>defaultReference(item)?.v??1;
const signed=(value,digits=4)=>{
  const rounded=Number(value.toFixed(digits));
  return (rounded>0?'+':'')+String(rounded).replace('-','−').replace('.',',');
};

export function planValues(item,{height=item.polarHeight,arrow=planReference(item),paper=1,zero=null}={}) {
  const factor=arrow/planReference(item)*height/(item.polarHeight*paper);
  const offset=item.rays.find(ray=>ray.id===zero)?.v??0;
  return item.rays.map(ray=>({...ray,v:(ray.v-offset)*factor}));
}

function distributeLabels(values,min,max,gap) {
  const positions=values.map(value=>Math.max(min,Math.min(max,value)));
  for(let i=1;i<positions.length;i++) positions[i]=Math.max(positions[i],positions[i-1]+gap);
  if(positions.at(-1)>max) {
    positions[positions.length-1]=max;
    for(let i=positions.length-2;i>=0;i--) positions[i]=Math.min(positions[i],positions[i+1]-gap);
  }
  return positions;
}

export function plans(item,level,settings={}) {
  const height=settings.height??item.polarHeight;
  const arrow=settings.arrow??planReference(item);
  const velocityFactor=arrow/planReference(item);
  const paper=settings.paper??1;
  const qMax=item.q.at(-1)[1]*paper;
  const velocityMax=Math.max(...item.markers.map(mark=>Math.abs(mark.v)))*1.5;
  const scale=Math.min(168/qMax,108/velocityMax);
  const baseline=(246+qMax*scale)/2;
  const y=(q)=>baseline-q*paper*scale;
  const x=(v)=>166+v*velocityFactor*scale;
  const point=(x,y,style)=>`<circle cx="${x}" cy="${y}" r="3.2" class="${style}"/>`;
  const text=(x,y,label,style='',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="plan-label ${style}">${label}</text>`;
  const segment=(x1,y1,x2,y2,style,tail='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${style}" ${tail}/>`;
  let linear=text(21,23,'Линейные скорости','plan-caption','start')+segment(x(0),36,x(0),226,'plan-axis');
  linear+=text(21,250,'Вертикаль: положение точки','plan-caption','start');
  const qLabels=distributeLabels(item.q.map(([,q])=>y(q)).reverse(),41,222,15).reverse();
  for(const [i,[name,q]] of item.q.entries()) {
    const pos=y(q);
    linear+=segment(82,pos,302,pos,'plan-guide')+point(x(0),pos,'plan-point');
    linear+=segment(70,qLabels[i],82,pos,'plan-guide')+text(16,qLabels[i]+4,name,'','start')+text(313,qLabels[i]+4, q ? signed(q*paper,2).slice(1) : '0','plan-q','end');
  }
  for(const part of item.lines.filter(line=>line.show<=level)) {
    const early=[['row',50],['class-147',50],['class-150',40]].find(([id])=>id===item.id);
    const stop=early&&part.id==='2'&&level<2;
    const start=item.id==='class-160'&&part.id==='3/3′'&&level<2;
    linear+=segment(x(start?0:part.v0),y(start?37.5:part.q0),x(stop?0:part.v1),y(stop?early[1]:part.q1),'plan-ray '+part.color);
  }
  const visible=item.markers.filter(mark=>mark.show<=level).sort((a,b)=>b.q-a.q);
  const velocityLabels=distributeLabels(visible.map(mark=>y(mark.q)-8),40,224,14);
  for(const [i,mark] of visible.entries()) {
    linear+=point(x(mark.v),y(mark.q),'plan-contact');
    if(mark.v) linear+=segment(x(0),y(mark.q),x(mark.v),y(mark.q),'plan-vector','marker-end="url(#plan-arrow)"');
    const labelX=mark.v<0?x(mark.v)-7:x(mark.v)+8;
    linear+=text(labelX,velocityLabels[i],signed(mark.v*velocityFactor,2),'plan-v',mark.v<0?'end':'start');
  }

  const origin=166, poleY=188;
  const baseRays=[...item.rays.map(ray=>ray.v),0];
  const maxRay=settings.zero?Math.max(...baseRays)-Math.min(...baseRays):Math.max(...baseRays.map(Math.abs));
  const angleScale=Math.min(96/(1.5*item.polarHeight),109*paper/(1.5*velocityFactor*maxRay));
  const readY=poleY-height*angleScale;
  let angular=text(21,23,'Угловые скорости','plan-caption','start');
  if(level>=4) angular+=segment(31,readY,305,readY,'plan-axis')+
    segment(origin,readY,origin,poleY,'plan-guide')+
    point(origin,poleY,'plan-point')+text(origin,poleY+19,'Π');
  const dimensionX=19;
  if(level>=4) angular+=segment(dimensionX,readY,dimensionX,poleY,'plan-guide')+
    segment(dimensionX-4,readY,dimensionX+4,readY,'plan-guide')+
    segment(dimensionX-4,poleY,dimensionX+4,poleY,'plan-guide')+
    text(dimensionX+7,(readY+poleY)/2+4,`L = ${height} мм`,'plan-caption','start');
  if(level>=4) {
    const rays=planValues(item,settings);
    const endpoints=rays.map(r=>({...r,x:origin+r.v*angleScale}));
    if(!rays.some(r=>r.v===0)) endpoints.push({id:'0',v:0,x:origin});
    if(settings.zero&&!rays.some(r=>r.id===settings.zero&&r.v===0)) endpoints.push({id:'0',v:0,x:origin});
    endpoints.sort((a,b)=>a.x-b.x);
    const labelXs=distributeLabels(endpoints.map(r=>r.x),39,292,37);
    for(const [i,ray] of endpoints.entries()) {
      if(ray.color) angular+=segment(origin,poleY,ray.x,readY,'plan-ray '+ray.color);
      angular+=point(ray.x,readY,'plan-point');
      const lx=labelXs[i];
      angular+=segment(ray.x,readY-2,lx,readY-15,'plan-guide');
      angular+=text(lx,readY-17,ray.id==='0/3'?'0 / 3':ray.id);
      if(level>=5) angular+=text(lx,readY-34,signed(ray.v,Math.abs(ray.v)<1?3:2),'plan-v');
    }
  } else {
    angular+=text(origin,121,'Следом перенесём сюда наклоны','plan-caption')+
      text(origin,140,'линий из первого плана','plan-caption');
  }
  if(level>=4) angular+=text(21,250,'Горизонталь: отметки от нуля','plan-caption','start');
  const frame=(body,alt,arrow=false)=>`<svg viewBox="0 0 326 265" role="img" aria-label="${alt}" class="plan-drawing">${arrow?'<defs><marker id="plan-arrow" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#b34b12"/></marker></defs>':''}${body}</svg>`;
  return `<div class="plans-grid">${frame(linear,'План линейных скоростей',true)}${frame(angular,'План угловых скоростей')}</div>`;
}

export function planReadings(item,settings) {
  const readings=planValues(item,settings);
  const [from,to]=item.output??({compound:['1','4'],row:['1','3'],planet:['1','H']}[item.id]);
  const source=readings.find(ray=>ray.id===from);
  const target=readings.find(ray=>ray.id===to);
  return {readings,from,to,ratio:target.v===0?null:source.v/target.v};
}
