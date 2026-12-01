import { num, symbol } from './content.js';

const TAU = 2 * Math.PI;
const pressure = Math.PI / 9;
const involute = (angle) => Math.tan(angle) - angle;
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const point = ([x,y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const centerline = (x1,y1,x2,y2) => `<path class="centerline" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const circle = (x,y,r,cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const schemePart = (id,body) => `<g data-scheme="${id}">${body}</g>`;
const label = (x,y,content,cls = 'draft-label', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${content}</text>`;
const dim = (x1,y1,x2,y2,cls = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dim ${cls}" marker-start="url(#dimension)" marker-end="url(#dimension)"/>`;
const ext = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="extension"/>`;
const subText = (text) => text.replace(/\[([^\]]+)\]/g, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>');

const gearCache = new Map();

function toothProfile(z, r, internal) {
  const key = [z, r.toFixed(4), internal].join(':');
  if (gearCache.has(key)) return gearCache.get(key);
  const m = 2 * r / z;
  const base = r * Math.cos(pressure);
  const root = r + (internal ? 1 : -1) * 1.25 * m;
  const tip = r + (internal ? -0.8 : 1) * m;
  const flankStart = internal ? root : Math.max(root, base);
  const thickness = (radius) => {
    const a = Math.acos(Math.min(1, base / radius));
    return Math.PI / (2 * z) + (internal ? -1 : 1) * (involute(pressure) - involute(a));
  };
  const profile = [[root,-Math.PI/z], [root,-thickness(flankStart)]];
  const flank = Array.from({ length: 7 }, (_, i) => {
    const radius = flankStart + (tip - flankStart) * i / 6;
    return [radius, thickness(radius)];
  });
  profile.push(...flank.map(([radius, a]) => [radius,-a]), [tip,0], ...flank.reverse(),
    [root,thickness(flankStart)], [root,Math.PI/z]);
  const shape = Array.from({ length:z }, (_, i) => profile.map(([radius, a]) =>
    point(polar(radius, a + i * TAU / z)))).flat().join(' L');
  const path = `M${shape} Z`;
  if (gearCache.size > 110) gearCache.clear();
  gearCache.set(key, path);
  return path;
}

function wheel({z,r,x,y,id,kind = 'blue',internal = false,phase = 0, quiet = false, schemeId=id}) {
  const mark = internal ? r + 12 : r * 0.72;
  const body = internal ? `M${r+19} 0a${r+19} ${r+19} 0 1 0 ${-2*(r+19)} 0
    a${r+19} ${r+19} 0 1 0 ${2*(r+19)} 0Z ${toothProfile(z,r,true)}` : toothProfile(z,r,false);
  return `<g class="wheel ${kind}${quiet?' quiet':''}" data-scheme="${schemeId}" transform="translate(${x} ${y})">
    <g data-rot="${id}" transform="rotate(${phase * 180 / Math.PI})">
      <path class="wheel-body" fill-rule="evenodd" d="${body}"/>
      ${internal?'':circle(0,0,r*.64,'inner-wheel')+circle(0,0,r*.46,'inner-wheel faint')}
      <path class="wheel-mark" d="M${mark-5} 0h10"/>
      ${circle(mark,0,3.5,'wheel-pin')}
    </g>
    ${circle(0,0,r,'pitch-circle')}
    ${internal?'':circle(0,0,Math.min(14, r*.33),'hub')+`<g data-upright="0 0">${label(0,4,id,'hub-id')}</g>`}
  </g>`;
}

const defs = `<defs><marker id="dimension" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5" orient="auto-start-reverse"><path d="M0 0L5 2.5L0 5Z" fill="#3c5a8a"/></marker><marker id="velocity" markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#b34b12"/></marker></defs>`;
let drawingId=0;
const svg = (body, title, height=354) => {
  const suffix='-'+ ++drawingId;
  const markers=defs.replace(/id="(dimension|velocity)"/g, (_,name)=>`id="${name}${suffix}"`);
  const content=body.replace(/url\(#(dimension|velocity)\)/g,(_,name)=>`url(#${name}${suffix})`);
  return `<svg viewBox="0 0 640 ${height}" class="drawing" role="img" aria-label="${title}">${markers}${content}</svg>`;
};

export function metrics([z1,z2,m]) {
  const d1 = m*z1;
  const d2 = m*z2;
  return {z1,z2,m,d1,d2,a:(d1+d2)/2, da1:d1+2*m,da2:d2+2*m,df1:d1-2.5*m,df2:d2-2.5*m,u:z2/z1,p:Math.PI*m,h:2.25*m,hf:1.25*m};
}

function annotation(key, x, y, r, angle, value, top) {
  const [dx,dy] = polar(r,angle);
  const [tx,ty] = polar(r+20,angle);
  const cx=x+tx+(top?4:0), cy=y+ty+(top?-1:5);
  const anchor=cx>535?'end':cx<105?'start':tx>0?'start':'end';
  return dim(x-dx,y-dy,x+dx,y+dy) +
    label(Math.max(15,Math.min(623,cx)),cy,
      `${subText(symbol(key))}${value === undefined ? '' : ' = '+num(value,3)+' мм'}`,
      'draft-label measure',anchor);
}

function arcPath(x,y,r,start,end) {
  const [x1,y1] = polar(r,start);
  const [x2,y2] = polar(r,end);
  return `M${x+x1} ${y+y1}A${r} ${r} 0 0 ${end>start?1:0} ${x+x2} ${y+y2}`;
}

function pairModel({dimensions,focus,visible, values, highlight, lineOfAction}) {
  const v = metrics(dimensions);
  const scale = Math.min(526/(v.d1+v.d2+2*v.m), 260/(v.d2+2*v.m));
  const r1 = v.d1 * scale/2, r2 = v.d2 * scale/2, a = r1+r2;
  const y=177, x1=320-r2, x2=320+r1, px=x1+r1;
  const pair = [[x1,r1,v.z1,'1','blue'],[x2,r2,v.z2,'2','ochre']];
  const active = (n) => focus.some(k => k.endsWith(String(n)) || ['a','u'].includes(k));
  let body = centerline(26,y,614,y) + pair.map(([x,r,z,id,kind]) =>
    wheel({x,y,r,z,id,kind,phase:id==='1'?0:Math.PI-Math.PI/z,quiet:highlight&&!active(Number(id))})
  ).join('');
  if (visible.includes('a')) {
    const top=25;
    body += ext(x1,top-9,x1,y-13)+ext(x2,top-9,x2,y-13)+dim(x1,top,x2,top) +
      label((x1+x2)/2,top-8,`a${values.a===undefined?'':' = '+num(values.a,3)+' мм'}`);
  }
  const diameterKeys = [['d1','da1','df1'],['d2','da2','df2']];
  pair.forEach(([x,r,z,id], i) => {
    const number = Number(id);
    const keys = diameterKeys[i];
    const angleOrigin = (i === 0 ? -2.63 : -0.42);
    keys.forEach((key,k) => {
      if (!visible.includes(key)) return;
      const kind = ['selected-pitch','selected-tip','selected-root'][k];
      const radius = r+[0,1,-1.25][k]*v.m*scale;
      body += circle(x,y,radius,kind)+annotation(key,x,y,radius,angleOrigin+k*.35,values[key],true);
    });
    if (visible.includes('z'+number)) {
      const key='z'+number;
      body += label(x,y+r+28,`${subText(symbol(key))}${values[key]===undefined?'':' = '+values[key]}`, 'draft-label wheel-label');
    }
    if (visible.includes('u')) {
      const start = i===0?-1.4:-.3;
      body += `<path class="rotation" d="${arcPath(x,y,r*.62,start,start+(i===0?1.05:-1.05))}" marker-end="url(#velocity)"/>`;
    }
  });
  body += circle(px,y,4,'contact')+label(px,y+21,'P','draft-label contact-label');
  if (lineOfAction) {
    const ux=Math.sin(pressure), uy=Math.cos(pressure);
    const rb1=r1*Math.cos(pressure), rb2=r2*Math.cos(pressure);
    const reach1=Math.sqrt((r1+v.m*scale)**2-rb1**2)-r1*Math.sin(pressure);
    const reach2=Math.sqrt((r2+v.m*scale)**2-rb2**2)-r2*Math.sin(pressure);
    body += circle(x1,y,rb1,'base-circle')+circle(x2,y,rb2,'base-circle');
    body += ext(px-93*ux,y-93*uy,px+109*ux,y+109*uy);
    body += `<line class="active-line" x1="${px-reach2*ux}" x2="${px+reach1*ux}" y1="${y-reach2*uy}" y2="${y+reach1*uy}"/>`;
    body += label(px+31,y+108,'линия зацепления','draft-label','start');
  }
  return {
    html:svg(body,'Внешнее зацепление, делительные окружности касаются в точке P'),
    moving:[['1',1,0],['2',-v.z1/v.z2,Math.PI-Math.PI/v.z2]],
  };
}

export function toothDetail(visible,values) {
  const selected = ['h','hf','m','p'].filter(key => visible.includes(key));
  if (!selected.length) return '';
  let profile = '<path class="tooth-section" d="M34 108H55L78 45H139L160 108H211L234 45H295L316 108H367L390 45H451L472 108H508V128H34Z"/>';
  profile += ext(34,45,571,45)+centerline(34,73,583,73)+ext(34,108,585,108);
  profile += label(34,30,'Развёртка по делительной окружности','draft-label','start');
  if (visible.includes('p')) {
    profile += ext(108,43,108,11)+ext(264,43,264,11)+dim(108,73,264,73) +
      label(186,66,`p${values.p===undefined?'':' ≈ '+num(values.p,2)+' мм'}`);
  }
  if (visible.includes('m')) profile += dim(483,45,483,73)+label(493,61,`hₐ = m${values.m===undefined?'':' = '+num(values.m,3)+' мм'}`,'draft-label','start');
  if (visible.includes('hf')) profile += dim(483,73,483,108)+label(493,96,subText('h[f]')+(values.hf===undefined?'':' = '+num(values.hf,3)+' мм'),'draft-label','start');
  if (visible.includes('h')) profile += dim(591,45,591,108)+label(612,118,`h${values.h===undefined?'':' = '+num(values.h,3)+' мм'}`,'draft-label','end');
  return `<div class="tooth-detail">${svg(profile,'Увеличенный профиль зубьев с шагом и радиальными высотами',135)}</div>`;
}

function revertedModel() {
  const scale=3, center=294, y1=88, y2=265;
  const wheels=[
    [20,center-30*scale,y1,'1','blue',0,1],[40,center,y1,'2','teal',Math.PI-Math.PI/40,-1/2],
    [45,center-30*scale,y2,'3','ochre',0,1/6],[15,center,y2,'2′','teal',Math.PI-Math.PI/15,-1/2],
  ];
  let body=centerline(130,y1,459,y1)+centerline(130,y2,459,y2)+centerline(center,y1,center,y2);
  body+=wheels.map(([z,x,y,id,kind,phase])=>wheel({z,x,y,id,kind,phase,r:z*scale/2})).join('');
  for(const [x,y,name] of [[center-20*scale,y1,'A'],[center-7.5*scale,y2,'B']]) {
    body+=circle(x,y,4,'contact')+label(x,y+21,name);
  }
  body+=label(center+14,175,'Один вал 2–2′','draft-label','start');
  body+=label(465,91,'Ступень 1','draft-label','start')+label(465,268,'Ступень 2','draft-label','start');
  return {html:svg(body,'Две проекции соосной двухступенчатой передачи'),moving:wheels.map(([, , , id,,phase,rate])=>[id,rate,phase])};
}

function davidModel(opt) {
  const {pairs,internal=false,ids=['1','2','3','2′'],rates,prefix=false}=opt;
  const x1=160,x3=480,y=166;
  const scale=internal?112/Math.max(...pairs.flat()):140/Math.max(...pairs.map(([central,planet])=>central+2*planet));
  const phase=[0,0,0,0];
  const wheelSpeeds=[rates[0],rates[2]-rates[3],rates[1],rates[2]-rates[3]];
  let body='';
  const orbits=[];
  for(const [i,[zCentral,zSatellite]] of pairs.entries()) {
    const center=i===0?x1:x3;
    const rCentral=zCentral*scale, rSatellite=zSatellite*scale;
    const offset=internal?rCentral-rSatellite:rCentral+rSatellite;
    const centerId=ids[i*2],satelliteId=ids[i*2+1];
    const satellitePhase=internal?Math.PI/zSatellite:Math.PI-Math.PI/zSatellite;
    phase[i*2+1]=satellitePhase;
    body+=centerline(center-130,y,center+135,y);
    body+=wheel({z:zCentral,r:rCentral,x:center,y,id:centerId,kind:i===0?'blue':'ochre',internal});
    body+=`<g data-orbit="true"><path class="carrier" d="M${center} ${y}h${offset}"/>
      ${wheel({z:zSatellite,r:rSatellite,x:center+offset,y,id:satelliteId,kind:'teal',phase:satellitePhase})}
      ${circle(center+rCentral,y,4,'contact')}
      <g data-upright="${center+rCentral} ${y+24}">${label(center+rCentral,y+24,i===0?'A':'C')}</g>
      <g data-upright="${center+offset} ${y-22}">${label(center+offset,y-22,'B')}</g></g>`;
    if(internal) body+=label(center,42,`Венец ${centerId}`);
    orbits.push([center,y,rates[3]]);
  }
  body+=label(160,318,`Пара ${ids[0]}–${ids[1]}`)+label(480,318,`Пара ${ids[2]}–${ids[3]}`);
  body+=label(320,348,'Две проекции блока сателлитов на водиле H');
  const moving=ids.map((id,i)=>[id,wheelSpeeds[i],phase[i]]);
  if(prefix) {
    const y2=428, z=70,r=34;
    body+=wheel({z,r,x:272,y:y2,id:'1',kind:'blue'});
    body+=wheel({z,r,x:340,y:y2,id:'2',kind:'violet',phase:Math.PI-Math.PI/z});
    body+=label(407,y2+4,'2 на валу H','draft-label','start');
    moving.push(['1',1,0],['2',rates[3],Math.PI-Math.PI/z]);
  }
  return {html:svg(body,'Планетарный редуктор с двумя проекциями блока сателлитов',prefix?482:365),moving,orbits};
}

function dialModel() {
  const x=245,y=177,r=104,small=r/5, offset=r+small;
  const phase=Math.PI-Math.PI/20;
  const body=wheel({z:100,r,x,y,id:'a',kind:'blue'})+
    `<g data-orbit="true"><path class="carrier" d="M${x} ${y}h${offset+31}"/>
    ${wheel({z:20,r:small,x:x+offset,y,id:'g',kind:'teal',phase})}
    ${circle(x+r,y,4,'contact')}
    <g data-upright="${x+offset+34} ${y}">${label(x+offset+34,y+4,'H')}</g></g>`+
    label(277,311,'Колесо a закреплено')+
    '<text x="320" y="338" text-anchor="middle" class="draft-label" data-dial-angle></text>';
  return {html:svg(body,'Колесо g катится по неподвижному колесу, поворачивая стрелку H'),
    moving:[['a',0,0],['g',5/6,phase]],orbit:[x,y,1/6],timeScale:2*Math.PI/12,
    custom:(plot,t)=>{plot.querySelector('[data-dial-angle]').textContent=`Рукоятка ${num(30*t,1)}° · Стрелка ${num(5*t,1)}°`;}};
}

function mechanismModel(type, opt) {
  if(type==='reverted') return revertedModel();
  if(type==='david') return davidModel(opt);
  if(type==='dial') return dialModel();
  if(type==='ring-drive') {
    const [z1,z2,z3,z4]=[24,36,20,80], k=1.28;
    const left=104,right=438,y=144, offset=(z1+z2)*k;
    const wheels=[
      {z:z1,x:left,y,id:1,kind:'blue',phase:0},
      {z:z2,x:left+offset,y,id:2,kind:'teal',phase:Math.PI-Math.PI/z2},
      {z:z4,x:right,y,id:4,kind:'ochre',phase:Math.PI/z4,internal:true},
      {z:z3,x:right+offset,y,id:3,kind:'teal',phase:0},
    ];
    let body=schemePart('O',centerline(38,y,267,y)+centerline(309,y,599,y));
    body+=wheels.map(w=>wheel({...w,r:w.z*k})).join('');
    for (const [px,name] of [[left+z1*k,'A'],[right+z4*k,'C']]) {
      body+=schemePart(name,circle(px,y,4,'contact')+label(px,y+23,name));
    }
    body+=label(right,y+z4*k+16,'4','hub-id')+
      label(151,290,'Первая ступень · 1–2')+label(448,290,'Вторая ступень · 3–4')+
      schemePart('shaft',label(320,322,'Колёса 2 и 3 на одном валу'));
    const rates={1:1,2:-z1/z2,3:-z1/z2,4:-z1*z3/(z2*z4)};
    return {html:svg(body,'Внешняя пара 1–2 и внутренняя пара 3–4 на общем валу',342),
      moving:wheels.map(({id,phase})=>[id,rates[id],phase])};
  }
  if (type==='row') {
    const y=170, z=[20,30,40], x=[107,237,419], r=z.map(n=>n*2.6);
    const phase=[0,Math.PI-Math.PI/30,0];
    let body=centerline(32,y,608,y);
    body+=z.map((n,i)=>wheel({z:n,r:r[i],x:x[i],y,id:i+1,kind:['blue','teal','ochre'][i],phase:phase[i]})).join('');
    body+=circle(x[0]+r[0],y,4,'contact')+circle(x[1]+r[1],y,4,'contact');
    body+=label(x[0]+r[0],y+25,'A')+label(x[1]+r[1],y+25,'B');
    return {html:svg(body,'Три внешних колеса на неподвижных осях'),moving:[[1,1,phase[0]],[2,-2/3,phase[1]],[3,.5,phase[2]]]};
  }
  if (type==='compound') {
    const k=60/25, x2=322, xa=x2-30*k, xb=x2+36*k;
    const wheels=[
      [24,xa,94,1,'blue',0],[36,x2,94,2,'teal',Math.PI-Math.PI/36],
      [24,x2,272,3,'teal',0],[48,xb,272,4,'ochre',Math.PI-Math.PI/48],
    ];
    let body=centerline(150,94,438,94)+centerline(224,272,548,272)+centerline(x2,94,x2,272);
    body+=wheels.map(([z,x,y,id,kind,phase])=>wheel({z,x,y,id,kind,phase,r:z*k/2})).join('');
    const a=xa+12*k,b=x2+12*k;
    body+=circle(a,94,4,'contact')+label(a,114,'A')+circle(b,272,4,'contact')+label(b,294,'B');
    body+=label(x2+20,183,'общий вал 2–3','draft-label','start');
    return {html:svg(body,'Две внешние ступени с колёсами 2 и 3 на общем валу',364),
      moving:wheels.map(([, , , id, ,phase], i)=>[id,[1,-2/3,-2/3,1/3][i],phase])};
  }
  if(type==='internal'||type==='mixed'||type==='planet'){
    const isPlanet=type==='planet', isInternal=type==='internal', x=306,y=175,r=137;
    const [zs,zp,zr]=isPlanet?(opt.teeth??[36,18,72]):isInternal?[0,22,60]:[20,20,60];
    const sunFixed=isPlanet&&opt.sunFixed;
    const inputRates=isPlanet&&opt.inputRates;
    const sun=Number(!sunFixed);
    const rs=r*zs/zr,rp=r*zp/zr,arm=isInternal?r-rp:rs+rp, xp=x+arm;
    const ps=Math.PI/(zs||1), pp=isInternal?Math.PI/zp:0, pr=isInternal?0:Math.PI/zr;
    const ring=isInternal?zp/zr:sunFixed?1:isPlanet&&opt.lockCarrier?-zs/zr:
      inputRates?inputRates[1]/inputRates[0]:type==='mixed'?-1/3:0;
    const h=isPlanet&&!opt.lockCarrier?(zs*sun+zr*ring)/(zs+zr):0;
    const pin=isInternal?1:h-zs/zp*(sun-h);
    const frame=isPlanet&&opt.carrierFrame?h:0;
    let body=centerline(116,y,500,y);
    body+=wheel({z:zr,r,x,y,id:'ring',schemeId:isInternal?2:sunFixed?1:3,kind:'ochre',internal:true,phase:pr});
    body+=label(612,40,isInternal?'Венец 2':sunFixed?'Венец 1 · солнце 3 закреплено':
      inputRates?'Венец 3 вращается':isPlanet&&!opt.lockCarrier&&!frame?'Венец 3 закреплён':'Венец 3','draft-label','end');
    if (zs) body+=wheel({z:zs,r:rs,x,y,id:sunFixed?3:1,phase:ps});
    body+=`<g data-orbit transform="rotate(0 ${x} ${y})">`;
    if (isPlanet) body+=schemePart('H',`<path d="M${x} ${y}H${xp}" class="carrier"/>`);
    body+=wheel({z:zp,r:rp,x:xp,y,id:isInternal?1:2,kind:'teal',phase:pp});
    if (isPlanet||type==='mixed'&&opt.labels) {
      const names = isPlanet?[['H',x+arm*.55,y-14]]:[];
      if(opt.labels) names.push(['A',x+rs,y+24],['B',xp,y-15],['C',x+r,y+24]);
      body+=names.map(([name,lx,ly])=>`<g data-upright="${lx} ${ly}" data-scheme="${name}">${label(lx,ly,name,'draft-label')}</g>`).join('');
    }
    body+=schemePart('C',circle(x+r,y,4,'contact'));
    if (zs) body+=schemePart('A',circle(x+rs,y,4,'contact'));
    body+='</g>';
    body+=schemePart('O',circle(x,y,2.5,'contact axis-dot')+(isPlanet&&opt.labels?label(x-12,y+20,'O'):''));
    if (isPlanet) body+=label(31,52,frame?'Вид из водила':'Вид со стойки','draft-label','start');
    const moving = isInternal ? [[1,1,pp],['ring',ring,pr]] :
      [[sunFixed?3:1,sun-frame,ps],[2,pin-h,pp],['ring',ring-frame,pr]];
    return { html:svg(body,'Венец и колесо с внутренним зацеплением'), moving, orbit:[x,y,h-frame] };
  }
  return null;
}

function involuteModel() {
  const x=263,y=169,r=70;
  const motion=(phi)=>{
    const a = polar(r,phi);
    return [[x+a[0],y+a[1]],[x+a[0]+r*phi*Math.sin(phi),y+a[1]-r*phi*Math.cos(phi)]];
  };
  const points=Array.from({length:100},(_,i)=>point(motion(2.3*i/99)[1]));
  return {
    html:svg(centerline(140,y,466,y)+circle(x,y,r,'curve-disc')+
      `<path class="trajectory ghost" d="M${points.join(' L')}"/><path class="trajectory" data-trace/>
      <path class="thread" data-thread/><circle class="contact" data-tip r="5"/><circle class="curve-tangent" data-tangent r="3.5"/>`+
      label(x,y+4,'основная окружность','draft-label')+label(30,28,'Нить касается окружности по касательной','draft-label','start'),
      'Эвольвента как траектория конца нити'),
    moving:[],
    custom:(root,t)=>{
      const phi=2.3*t/12;
      const [a,b]=motion(phi);
      const samples=Array.from({length:65},(_,i)=>point(motion(phi*i/64)[1]));
      root.querySelector('[data-trace]').setAttribute('d','M'+samples.join(' L'));
      root.querySelector('[data-thread]').setAttribute('d',`M${point(a)}L${point(b)}`);
      [['tip',b],['tangent',a]].forEach(([key,[cx,cy]])=>{
        const dot=root.querySelector(`[data-${key}]`);
        dot.setAttribute('cx',cx);
        dot.setAttribute('cy',cy);
      });
    }
  };
}

function cycloidModel(inside) {
  const x=320,y=177,R=100,r=100/3,s=inside?-1:1;
  const motion=(t)=>{
    const a=polar(R+s*r,t), b=polar(-s*r,(1+s*R/r)*t);
    return [[x+a[0],y+a[1]],[x+a[0]+b[0],y+a[1]+b[1]]];
  };
  const track=Array.from({length:181},(_,i)=>point(motion(TAU*i/180)[1]));
  return {
    html:svg(circle(x,y,R,'curve-disc')+`<path class="trajectory ghost" d="M${track.join(' L')}"/>
      <path data-trace class="trajectory"/><path data-thread class="thread"/>
      <circle data-rolling class="rolling-disc" r="${r}"/><path data-spoke class="rolling-spoke"/>
      <circle data-tip class="contact" r="5"/>`+label(31,34,inside?'Внутреннее качение':'Внешнее качение','draft-label','start'),
      inside?'Построение гипоциклоиды':'Построение эпициклоиды'),
    moving:[],
    custom:(root,t)=>{
      const phi=TAU*t/12;
      const [c,p]=motion(phi);
      root.querySelector('[data-trace]').setAttribute('d','M'+Array.from({length:121},(_,i)=>point(motion(phi*i/120)[1])).join(' L'));
      root.querySelector('[data-thread]').setAttribute('d',`M${x} ${y}L${point(c)}`);
      root.querySelector('[data-spoke]').setAttribute('d',`M${point(c)}L${point(p)}`);
      [['rolling',c],['tip',p]].forEach(([key,[cx,cy]])=>{
        const dot=root.querySelector(`[data-${key}]`);
        dot.setAttribute('cx',cx);
        dot.setAttribute('cy',cy);
      });
    }
  };
}

export function diagram(type, opts) {
  if (type==='pair') return pairModel(opts);
  if (type==='involute') return involuteModel();
  if (type==='cycloid') return cycloidModel(opts.inside);
  return mechanismModel(type,opts);
}

export function player(root, type, config, onOrbitFrame) {
  const plot = root.querySelector('.plot');
  const seek = root.querySelector('input[type="range"]');
  const timer = root.querySelector('.clock');
  const play = root.querySelector('[data-play]');
  let rate=1,time=config.time??0,raf=null,previous=null,model;
  let wheels=[],orbits=[];
  const paint = () => {
    const base=time*(model.timeScale??.87);
    wheels.forEach(([node,ratio,phase]) => node.setAttribute('transform',`rotate(${(phase+ratio*base)*180/Math.PI})`));
    for (const [orbit,[x,y,ratio],uprights] of orbits) {
      const angle=ratio*base*180/Math.PI;
      orbit.setAttribute('transform',`rotate(${angle} ${x} ${y})`);
      uprights.forEach(node=>node.setAttribute('transform',`rotate(${-angle} ${node.dataset.upright})`));
    }
    if(onOrbitFrame&&orbits.length) onOrbitFrame(orbits[0][1][2]*base,time);
    model.custom?.(plot,time);
    seek.value=time;
    timer.textContent=num(time,1)+' с';
  };
  const mount = (opts) => {
    model=diagram(type,opts);
    plot.innerHTML=model.html;
    wheels=model.moving.map(([id,ratio,phase])=>[plot.querySelector(`[data-rot="${id}"]`),ratio,phase]);
    const positions=model.orbits??(model.orbit?[model.orbit]:[]);
    orbits=Array.from(plot.querySelectorAll('[data-orbit]'),(node,index)=>
      [node,positions[index],Array.from(node.querySelectorAll('[data-upright]'))]);
    paint();
  };
  function stop() {
    if (raf!==null) cancelAnimationFrame(raf);
    raf=null;
    previous=null;
    play.innerHTML='<span aria-hidden="true">▶</span> Пуск';
  }
  function tick(now) {
    if(previous!==null) time=Math.min(12,time+Math.min((now-previous)/1000,.05)*rate);
    previous=now;
    paint();
    if(time>=12) stop();
    else raf=requestAnimationFrame(tick);
  }
  const pauseWhenHidden = () => { if (document.hidden) stop(); };
  document.addEventListener('visibilitychange',pauseWhenHidden);
  mount(config);
  play.addEventListener('click',()=>{
    if (raf!==null) {stop();return;}
    if(time>=12) time=0;
    play.innerHTML='<span aria-hidden="true">Ⅱ</span> Пауза';
    raf=requestAnimationFrame(tick);
  });
  seek.addEventListener('input',()=>{
    stop();
    time=Number(seek.value);
    paint();
  });
  root.querySelector('[data-reset]').addEventListener('click',()=>{
    stop();
    time=0;
    paint();
  });
  root.querySelector('[data-speed]').addEventListener('change',(event)=>{rate=Number(event.target.value);});
  return { update:mount, pause:stop, destroy:()=>{stop();document.removeEventListener('visibilitychange',pauseWhenHidden);} };
}
