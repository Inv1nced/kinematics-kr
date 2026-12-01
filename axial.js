const stroke = (x1,y1,x2,y2,kind='') => `<line class="${kind}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const path = (d,kind='') => `<path class="${kind}" d="${d}"/>`;
const label = (x,y,value,kind='') => `<text class="${kind}" x="${x}" y="${y}" text-anchor="middle">${value}</text>`;
const dot = (x,y,r,kind='') => `<circle class="${kind}" cx="${x}" cy="${y}" r="${r}"/>`;
const cap = (x,y) => stroke(x-8,y,x+8,y);
const group = (kind,body,part) => `<g class="${kind}"${part?` data-scheme="${part}"`:''}>${body}</g>`;

function wheel(id,x,top,bottom,kind,labelX,labelY,split) {
  const rim=split===undefined?stroke(x,top,x,bottom):stroke(x,top,x,split-7)+stroke(x,split+7,x,bottom);
  return group(kind,rim+cap(x,top)+cap(x,bottom)+label(labelX,labelY,id),id);
}

function ring(id,x,end,top,bottom,labelY,kind,split) {
  const offset=end>x?-18:18;
  const rim=split===undefined?`V${bottom}`:`V${split-7} M${x} ${split+7}V${bottom}`;
  return group(kind,path(`M${end} ${top+13}V${top}H${x}${rim}H${end}V${bottom-13}`)+
    cap(end,top+13)+cap(end,bottom-13)+label(x+offset,labelY,id),id);
}

function support(x1,x2,y,kind='') {
  let body=path(`M${x1} ${y-17}v10H${x2}v-10 M${x1} ${y+17}v-10H${x2}v10`);
  for(let x=x1+1;x<x2-4;x+=6) {
    body+=stroke(x,y-8,x+5,y-15)+stroke(x,y+15,x+5,y+8);
  }
  return group(kind,body);
}

function bearing(x,y) {
  return group('ax-h',path(`M${x-16} ${y-5}H${x+16} M${x-16} ${y+5}H${x+16}`),'H');
}

function mark(name,x,y,lx,ly) {
  return group('ax-point',stroke(x,y,lx,ly-4)+dot(x,y,3.2)+
    `<rect x="${lx-8}" y="${ly-14}" width="16" height="17" rx="3"/>`+label(lx,ly,name),name);
}

function carrier(x,top,axis,end) {
  return group('ax-h',path(`M${x} ${top+5}V${axis}H${end}`)+
    label(x+14,(axis+top)/2,'H'),'H');
}

function row(item) {
  const [, [,a], [,middle], [,b], [,out]]=item.q;
  const y=q=>281-q*1.58;
  const x=151;
  let parts='';
  const wheels=[['1',0,a,'ax-in'],['2',middle,b-middle,'ax-sat'],['3',out,out-b,'ax-out']];
  for(const [id,q,r,kind] of wheels) {
    parts+=wheel(id,x,y(q+r)+(id==='1'?3:0),y(q-r)-(id==='3'?3:0),kind,x-22,y(q)+5);
    parts+=stroke(x,y(q),254,y(q),kind)+support(208,247,y(q));
  }
  return {
    height:337,parts,points:mark('A',x,y(a),x+36,y(a)+5)+mark('B',x,y(b),x+36,y(b)+5),
    caption:'Каждая горизонтальная полоска ведёт к опоре своего вала. A — контакт 1–2, B — контакт 2–3.',
  };
}

function compound(item,reverted) {
  const marks=Object.fromEntries(item.q);
  const a=marks.A, b=marks.B, middle=marks['O₂/O₃']??marks['O₂'], out=marks['O₄']??0;
  const y=q=>(reverted?190:280)-q*1.36;
  const left=96,right=242;
  const r4=Math.abs(out-b);
  const leftAxis=y(0),midAxis=y(middle),rightAxis=y(out);
  const rightTop=reverted?y(b)+3:y(out+r4);
  const rightBottom=reverted?y(-r4):y(b)-3;
  const parts=wheel('1',left,y(a)+3,leftAxis+a*1.36,'ax-in',left-15,leftAxis+31)+
    wheel('2',left,y(middle+(middle-a)),y(a)-3,'ax-sat',left-21,midAxis-13)+
    wheel(reverted?'2′':'3',right,reverted?y(2*middle-b):y(b)+3,reverted?y(b)-3:y(2*middle-b),'ax-sat',right+22,midAxis+(reverted?-12:17))+
    wheel(reverted?'3':'4',right,rightTop,rightBottom,'ax-out',right-21,rightAxis+(reverted?24:-16))+
    stroke(left,midAxis,right,midAxis,'ax-sat ax-shaft')+
    stroke(29,leftAxis,left,leftAxis,'ax-in')+support(34,72,leftAxis)+
    stroke(right,rightAxis,321,rightAxis,'ax-out')+support(269,316,rightAxis);
  return {
    height:reverted?275:330,parts,
    points:mark('A',left,y(a),left+26,y(a)+5)+mark('B',right,y(b),right-25,y(b)+5),
    caption:reverted?'Проследи общий вал 2–2′. Оси 1 и 3 лежат на одной горизонтали, у каждого колеса свой вал.':
      'Слева зацепляются 1 и 2, справа 3 и 4. Горизонталь между 2 и 3 — их общий вал.',
  };
}

function planet(item,type) {
  const mixed=type==='mixed', fixedSun=item.modelOptions?.sunFixed;
  const rotatingRing=item.modelOptions?.inputRates;
  const marks=Object.fromEntries(item.q);
  const y=q=>166-q*126/marks.C;
  const hub=y(0),b=y(marks.B??marks['O₂']),a=y(marks.A),c=y(marks.C);
  const x=166;
  const sunId=fixedSun?'3':'1',ringId=fixedSun?'1':'3';
  const sunKind='ax-in',ringKind='ax-out';
  let parts=ring(ringId,71,x,c-13,hub+(hub-c)+13,hub-31,ringKind)+
    wheel(sunId,x,a+3,hub+(hub-a),sunKind,x+24,hub+29)+
    wheel('2',x,c+3,a-3,'ax-sat',x-21,b+5);
  parts+=fixedSun?support(111,x,hub,sunKind):stroke(108,hub,x,hub,sunKind)+support(111,146,hub);
  parts+=mixed||fixedSun||rotatingRing?stroke(25,hub,71,hub,ringKind)+support(28,57,hub):
    support(34,71,hub,ringKind)+stroke(34,hub,71,hub,ringKind);
  if(mixed) {
    parts+=stroke(x,b,307,b,'ax-sat')+support(248,298,b);
  } else {
    parts+=stroke(x,b,239,b,'ax-sat')+bearing(221,b)+carrier(221,b,hub,319)+support(275,313,hub);
    if(item.id==='class-153') {
      parts+=path(`M245 ${hub}v-36h23v72h-23v-36`,'ax-h');
    }
  }
  return {
    height:326,parts,
    points:mark('A',x,a,x-31,a+5)+mark('C',x,c,x-31,c+5)+
      (mixed?'':mark('B',221,b,269,b+5)+mark('O',221,hub,221,hub+26)),
    caption:mixed?'Ось 2 держит стойка. A — внешнее зацепление, C — зацепление с венцом изнутри.':
      `${fixedSun?'Солнце 3 закреплено.':rotatingRing?'Солнце 1 и венец 3 вращаются.':'Венец 3 закреплён.'} A — контакт с солнцем, C — с венцом. H держит ось сателлита в B.${item.id==='class-153'?' Барабан вращается вместе с H.':''}`,
  };
}

function ringDrive(item) {
  const {A:a,'O₂/O₃':shaft,C:c}=Object.fromEntries(item.q);
  const y=q=>196-q*1.52;
  const x1=102,x3=232, rim=300;
  const parts=wheel('1',x1,y(a)+3,y(-a),'ax-in',x1+21,y(0)+18)+
    wheel('2',x1,y(2*shaft-a),y(a)-3,'ax-sat',x1-22,y(shaft)+5)+
    wheel('3',x3,y(c)+3,y(2*shaft-c),'ax-sat',x3+22,y(shaft)+15)+
    ring('4',rim,x3,y(c)-13,y(-c)+13,y(0)-28,'ax-out')+
    group('',stroke(x1,y(shaft),x3,y(shaft),'ax-sat ax-shaft')+support(153,187,y(shaft)),'shaft')+
    group('',stroke(28,y(0),x1,y(0),'ax-in')+support(32,73,y(0))+
      stroke(rim,y(0),347,y(0),'ax-out')+support(310,343,y(0)),'O');
  return {
    height:342,parts,points:mark('A',x1,y(a),x1-29,y(a)+5)+mark('C',x3,y(c),x3-30,y(c)+5),
    caption:'Слева зацепляются 1 и 2. Справа колесо 3 находится внутри венца 4. Проследи прямой вал между 2 и 3.',
  };
}

function externalDavid(item,isCompound) {
  const {A:a,C:c,B:b}=Object.fromEntries(item.q);
  const s=isCompound?1.58:4.03;
  const axis=isCompound?193:235;
  const y=q=>axis-q*s;
  const left=isCompound?72:96,right=isCompound?200:247,hx=isCompound?132:171;
  const ids=isCompound?['4','3′','5','3']:['1','2','3','2′'];
  const end=isCompound?283:325;
  let parts=wheel(ids[0],left,y(a)+3,y(-a),'ax-in',left-20,axis-20)+
    wheel(ids[1],left,y(2*b-a),y(a)-3,'ax-sat',left-20,y(b)+3)+
    wheel(ids[3],right,y(2*b-c),y(c)-3,'ax-sat',right+23,y(b)+2)+
    wheel(ids[2],right,y(c)+3,y(-c),'ax-out',right+19,axis-22,axis)+
    stroke(left,y(b),right,y(b),'ax-sat ax-shaft')+bearing(hx,y(b))+
    carrier(hx,y(b),axis,end)+support(right,isCompound?244:311,axis,'ax-out')+
    stroke(26,axis,left,axis,'ax-in')+support(29,left-9,axis);
  if(isCompound) {
    const r=35*s,low=axis+2*r;
    parts+=wheel('2',end,axis-r,axis+r-3,'ax-h',end+20,axis+22)+
      wheel('1',end,axis+r+3,low+r,'ax-in',end-18,low+22)+
      stroke(end,low,337,low,'ax-in')+support(303,333,low);
  }
  return {
    height:isCompound?378:351,parts,
    points:mark('A',left,y(a),left-27,y(a)+4)+mark('C',right,y(c),right+27,y(c)+5)+
      mark('B',hx,y(b),hx,y(b)-14)+mark('O',hx,axis,hx,axis+27),
    caption:isCompound?'Колесо 2 на валу H. В планетарной ступени общий вал объединяет 3 и 3′. Колесо 5 закреплено.':
      'Проследи H от нижней оси O до втулки B. Через втулку проходит общий вал 2–2′. Колесо 3 закреплено.',
  };
}

function internalDavid() {
  // The small eccentricity is exaggerated so the shaft and main axis are readable.
  const axis=177,b=144,left=108,right=221,hx=254;
  const parts=ring('1',49,left,25,312,100,'ax-in')+ring('3',305,right,21,316,103,'ax-out',axis)+
    wheel('2',left,41,248,'ax-sat',left+20,211)+wheel('2′',right,37,252,'ax-sat',right-22,210)+
    stroke(left,b,right,b,'ax-sat ax-shaft')+bearing(170,b)+
    path(`M170 ${b+5}H${hx}V${axis}H342`,'ax-h')+label(269,164,'H','ax-h')+
    stroke(20,axis,49,axis,'ax-in')+support(21,43,axis)+support(305,335,axis,'ax-out');
  return {height:333,parts,
    points:mark('A',left,40,left+23,44)+mark('C',right,36,right-24,40)+
      mark('B',170,b,170,b-15)+mark('O',hx,axis,hx,axis+27),
    caption:'H ведёт общий вал 2–2′. Оба зацепления внутренние. Венец 3 закреплён. Малый разнос осей на рисунке увеличен для читаемости.',
  };
}

function dial() {
  const axis=111,a=211,b=231,x=125,hx=204;
  const parts=wheel('a',x,11,a-3,'ax-in',x-23,axis-27)+
    wheel('g',x,a+3,251,'ax-sat',x-21,246)+support(77,x,axis,'ax-in')+
    path(`M311 ${axis}H${hx}V${b-5}`,'ax-h')+label(hx+17,165,'H','ax-h')+
    bearing(hx,b)+support(241,291,axis)+stroke(x,b,289,b,'ax-sat')+
    `<rect x="275" y="216" width="13" height="30" rx="4" class="ax-sat"/>`;
  return {height:270,parts,
    points:mark('A',x,a,x-29,a+4)+mark('B',hx,b,hx,b+27)+mark('O',hx,axis,hx,axis-15),
    caption:'Неподвижное колесо a зацепляется с рукояткой g в A. Стрелка H держит ось рукоятки в B.',
  };
}

function axialModel(item,type) {
  switch(type) {
    case 'row': return row(item);
    case 'compound':
    case 'reverted': return compound(item,type==='reverted');
    case 'mixed':
    case 'planet': return planet(item,type);
    case 'ring-drive': return ringDrive(item);
    case 'david': return item.modelOptions.internal?internalDavid():externalDavid(item,item.modelOptions.prefix);
    case 'dial': return dial();
  }
}

function carrierMotion(inverted) {
  const start=inverted?105:25;
  return `<details class="ax-motion">
    <summary>Как движется ось B</summary>
    <svg viewBox="0 0 340 126" role="img" aria-label="Вдоль вала точка B движется по окружности. Сбоку видно изменение её высоты.">
      ${label(79,16,'Вдоль вала')}${label(251,16,'Сбоку')}
      ${path('M40 65a40 40 0 1 0 80 0a40 40 0 1 0-80 0','ax-guide')}
      ${stroke(210,65,304,65,'ax-guide')}${stroke(252,25,252,105,'ax-guide')}
      ${dot(80,65,3,'ax-h ax-pivot')}${dot(252,65,3,'ax-h ax-pivot')}
      <g data-ax-turn class="ax-h">${stroke(80,65,80,start,'ax-shaft')}${dot(80,start,4,'ax-pivot')}</g>
      <g data-ax-project="${start}" class="ax-h">${stroke(252,65,252,start,'ax-shaft')}${stroke(252,start,280,start,'ax-shaft')}
        ${dot(280,start,4,'ax-pivot')}${label(293,start+5,'B')}</g>
      ${label(67,80,'O')}${label(240,80,'O')}
    </svg>
    <label class="ax-time"><span>Положение водила</span>
      <input type="range" min="0" max="12" step="0.05" value="0" data-ax-time>
    </label>
    <p>Передвинь ползунок и проследи за точкой B. Вдоль вала видно круговое движение, сбоку видно, как B поднимается и опускается. O остаётся на месте.</p>
  </details>`;
}

function davidSpeed() {
  return `<details class="ax-motion">
    <summary>Как найти скорость H в №158</summary>
    <p>В B водило держит вал двух сателлитов. Чтобы узнать скорость B по чертежу, сначала отметь конец стрелки A′ и нулевую скорость в C. Соедини A′ с C и продли прямую до высоты B. Получишь конец стрелки B′.</p>
    <p>Точка O на главной оси водила стоит. Соедини O с B′. Если знаешь линейную скорость v<sub>B</sub> в м/с и плечо OB в метрах, то ω<sub>H</sub> = v<sub>B</sub>/OB в рад/с. На бумаге вместо скоростей измеряем длины стрелок. Наклон этой линии равен BB′/OB. На плане тренажёра это −12/30 = −0,4. Для колеса 1 наклон равен AA′/OA = 24/12 = 2.</p>
    <p>Делим наклоны и получаем <strong>i<sub>1–H</sub> = 2/(−0,4) = −5</strong>. На доске преподаватель взял ω₁ = 50 рад/с. Поэтому <strong>ω<sub>H</sub> = 50/(−5) = −10 рад/с</strong>. Минус означает встречное вращение.</p>
  </details>`;
}

export function axialView(item) {
  const type=item.model??item.id;
  const model=axialModel(item,type);
  const modelAlt='Условная осевая схема. '+model.caption;
  const hasCarrier=['planet','david','dial'].includes(type);
  return `<section class="stage axial" data-axial aria-labelledby="axial-title">
    <h2 class="figure-top" id="axial-title"><span class="figure-marker" aria-hidden="true"></span> Вид сбоку</h2>
    <div class="axial-controls" aria-label="Оформление осевой схемы" role="group">
      <button type="button" class="button outline" data-ax-style="marked" aria-pressed="true">С подсказками</button>
      <button type="button" class="button outline" data-ax-style="plain" aria-pressed="false">Как на КР</button>
    </div>
    <svg viewBox="0 0 360 ${model.height}" class="axial-drawing" role="img" aria-label="${modelAlt}">
      ${model.parts}${model.points}
    </svg>
    <p class="figure-caption">${model.caption}</p>
    ${hasCarrier?carrierMotion(type==='dial'):''}
    ${item.id==='class-158'?davidSpeed():''}
  </section>`;
}

export function bindAxial(root,mainTimeline) {
  const controls=Array.from(root.querySelectorAll('[data-ax-style]'));
  for(const button of controls) {
    button.addEventListener('click',()=>{
      root.classList.toggle('axial-plain',button.dataset.axStyle==='plain');
      for(const item of controls) item.setAttribute('aria-pressed',String(item===button));
    });
  }
  const carrier=root.querySelector('[data-ax-turn]');
  const projection=root.querySelector('[data-ax-project]');
  if(!carrier) return undefined;
  const timeline=root.querySelector('[data-ax-time]');
  timeline.addEventListener('input',()=>{
    mainTimeline.value=timeline.value;
    mainTimeline.dispatchEvent(new Event('input',{bubbles:true}));
  });
  const start=Number(projection.dataset.axProject);
  const [arm,pin,point,name]=projection.children;
  return (angle,time)=>{
    timeline.value=time;
    const degrees=angle*180/Math.PI;
    carrier.setAttribute('transform',`rotate(${degrees} 80 65)`);
    const offset=(65-start)*(1-Math.cos(angle));
    arm.setAttribute('y2',start+offset);
    for(const part of [pin,point,name]) part.setAttribute('transform',`translate(0 ${offset})`);
  };
}
