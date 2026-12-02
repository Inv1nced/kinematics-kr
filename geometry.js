import { num } from './content.js';
import { transmissions, planReadings, planReference } from './transmission.js';

const lessonSteps=[
  {
    title:'Почему на чертеже две разные оси',
    story:'Поставь колёса на одной линии центров и мысленно поверни рисунок так, чтобы она стала вертикальной. Высота любой точки показывает её место на механизме. Вращение сдвигает точки на этой линии поперёк неё. Поэтому скорость рисуем вбок: вправо или влево.',
    formula:'вертикаль: положение точки q\nгоризонталь: касательная скорость в масштабе',
    level:0,
  },
  {
    title:'Почему проводим прямую через центр',
    story:'У колеса с неподвижной осью центр стоит. При одном повороте точка на вдвое большем радиусе проходит вдвое более длинную дугу за то же время. Скорость растёт пропорционально расстоянию от центра, поэтому на плане получается прямая. В точке A касательные скорости двух начальных окружностей равны. Одно положение конца стрелки A′ подходит сразу обеим прямым.',
    formula:'v = ωr\nлиния 1: O[1] → A′\nлиния 2: O[2] → A′',
    level:1,
  },
  {
    title:'Почему первую стрелку можно выбрать',
    story:'Чтобы узнать передаточное отношение, достаточно задать одно направление и взять удобную длину стрелки. Здесь от A до O₂ 36 мм по вертикали. Если взять и A′ на 36 мм вправо, на каждый 1 мм вверх линия колеса 2 уходит на 1 мм влево. Точка B находится выше O₂ на 24 мм, поэтому B′ попадает на 24 мм влево. У 2 и 3 общий вал и один наклон.',
    formula:'наклон 2 и 3 = −36/36 = −1\nBB′ = −1 × 24 = −24 мм на листе',
    level:2,
  },
  {
    title:'Почему идём от B′ к O₄',
    story:'B′ показывает общую скорость колёс 3 и 4 в их зацеплении. У колеса 4 есть вторая известная точка: неподвижный центр O₄ с нулевой скоростью. Соединяем две известные точки и получаем линию колеса 4.',
    formula:'наклон 4 = (0 − (−24))/(132 − 84) = +0,5',
    level:3,
  },
  {
    title:'Зачем нужен новый полюс Π',
    story:'На первом рисунке прямые начались в разных местах. Их наклоны удобно сравнить, если перенести прямые параллельно в одну точку Π и дать им одинаковый подъём L. Наклон сохраняется, а горизонтальное смещение от нуля теперь показывает, какая угловая скорость больше и в какую сторону вращается колесо.',
    formula:'наклон = изменение по горизонтали / подъём\nK = наклон × L',
    level:4,
  },
  {
    title:'Что происходит, если взять 12 мм вместо 24',
    story:'На высоте 24 мм получаются входной и выходной отрезки +36 и +12 мм. Уменьши высоту до 12 мм. Подобные треугольники дадут +18 и +6 мм. Числитель и знаменатель уменьшились вдвое, поэтому отношение осталось таким же. Это работает на любой схеме, когда для сравниваемых линий взят общий масштаб.',
    formula:'i[1–4] = (+36)/(+12) = (+18)/(+6) = +3',
    level:5,
  },
];
export const graphicLesson={
  ...transmissions[0],
  id:'geometry',model:'compound',short:'Как построить план',
  title:'Почему план скоростей работает', output:['1','4'],
  input:'Сначала посмотрим, как скорость меняется вдоль радиуса, затем повторим построение для двух внешних ступеней с общим валом 2–3.',
  target:'Научись узнавать, какие числа задаёт механизм, а какие выбираешь ты.',
  graphic:lessonSteps,
};

export function geometryMotion() {
  return `<details class="geo-motion"><summary>Почему точка дальше от оси движется быстрее</summary>
    <svg viewBox="0 0 310 170" role="img" aria-label="Две точки одного колеса одновременно проходят одинаковый угол, внешняя описывает вдвое более длинную дугу">
      <defs><marker id="geo-tip" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker></defs>
      <circle cx="87" cy="85" r="67" class="geo-disc"/><circle cx="87" cy="85" r="3" class="plan-point"/>
      <path d="M87 85V18" class="geo-start"/>
      <path data-short-arc class="geo-arc geo-inner"/><path data-long-arc class="geo-arc geo-outer"/>
      <g data-radius-arm>
        <path d="M87 85V18" class="geo-spoke"/>
        <circle cx="87" cy="51.5" r="4" class="geo-dot geo-inner"/>
        <circle cx="87" cy="18" r="4" class="geo-dot geo-outer"/>
        <path d="M87 51.5h20" class="geo-vector geo-inner" marker-end="url(#geo-tip)"/>
        <path d="M87 18h40" class="geo-vector geo-outer" marker-end="url(#geo-tip)"/>
      </g>
      <text x="174" y="61" class="plan-label">Внутренняя · r</text>
      <text x="174" y="88" class="plan-label">Внешняя · 2r</text>
      <text x="174" y="122" class="plan-label">v₂ = 2v₁</text>
    </svg>
    <button class="button outline" type="button" data-rotate-lesson>Повернуть колесо</button>
    </details>`;
}

export function bindGeometryMotion(scene) {
  const button=scene.querySelector('[data-rotate-lesson]');
  const arm=scene.querySelector('[data-radius-arm]');
  const arcs=[scene.querySelector('[data-short-arc]'),scene.querySelector('[data-long-arc]')];
  let frame=0;
  const draw=(angle)=>{
    arm.setAttribute('transform',`rotate(${angle} 87 85)`);
    const radians=angle*Math.PI/180;
    [33.5,67].forEach((radius,i)=>{
      arcs[i].setAttribute('d',`M87 ${85-radius} A${radius} ${radius} 0 0 1 ${87+radius*Math.sin(radians)} ${85-radius*Math.cos(radians)}`);
    });
  };
  button.addEventListener('click',()=>{
    cancelAnimationFrame(frame);
    draw(0);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) {draw(65);return;}
    const start=performance.now();
    const tick=(now)=>{
      const part=Math.min(1,(now-start)/1000);
      draw(65*part);
      if(part<1) frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  });
  return ()=>cancelAnimationFrame(frame);
}

export function scaleCard(item) {
  const arrow=planReference(item);
  const mark=item.reference??'A';
  return `<div class="geo-controls" data-geo-controls hidden>
      <div class="geo-settings">
        <label data-scale-arrow>Стрелка ${mark}${mark}′ <output data-arrow-text>${num(arrow)} мм</output>
          <input data-arrow aria-label="Стрелка ${mark}${mark}′" type="range" min="${arrow/2}" max="${arrow*1.5}" step="0.5" value="${arrow}">
        </label>
        <label data-scale-height>Высота L от Π <output data-height-text>${item.polarHeight} мм</output>
          <input data-height aria-label="Высота L от Π" type="range" min="${item.polarHeight/2}" max="${item.polarHeight*1.5}" step="0.5" value="${item.polarHeight}">
        </label>
        ${item.classScale?`<label>Масштаб размеров <output data-paper-text>1 мм/зуб</output>
          <input data-paper aria-label="Масштаб размеров" type="range" min="0.5" max="1.5" step="0.25" value="1">
        </label>`:''}
        ${item.id==='class-156'?`<label data-zero-label>Ноль угловой шкалы
          <select data-plan-zero><option value="">Стойка, колесо 3</option><option value="H">Водило H</option><option value="1">Колесо 1</option></select>
        </label>`:''}
      </div>
      ${item.classScale?'<p class="geo-paper-result" data-paper-result></p>':''}
      <p class="geo-compare" data-plan-reading aria-live="polite" aria-atomic="true"></p>
      <p class="geo-baseline" data-baseline hidden>В тексте шага приведены числа для начальных настроек. На чертеже показаны твои настройки.</p>
    </div>`;
}

const signed=value=>(value>0?'+':'')+num(value,4).replace('-', '−');
export function syncScaleCard(wrapper,item,level,settings) {
  wrapper.hidden=level<1&&!item.classScale;
  wrapper.querySelector('[data-scale-arrow]').hidden=level<1;
  wrapper.querySelector('[data-scale-height]').hidden=level<4;
  const choice=wrapper.querySelector('[data-zero-label]');
  if(choice) choice.hidden=level<4;
  const reference=item.reference??'A';
  wrapper.querySelector('[data-arrow-text]').textContent=num(settings.arrow)+' мм';
  wrapper.querySelector('[data-height-text]').textContent=num(settings.height)+' мм';
  wrapper.querySelector('[data-arrow]').setAttribute('aria-valuetext',num(settings.arrow)+' миллиметров');
  wrapper.querySelector('[data-height]').setAttribute('aria-valuetext',num(settings.height)+' миллиметров');
  if(item.classScale) {
    wrapper.querySelector('[data-paper-text]').textContent=num(settings.paper)+' мм/зуб';
    wrapper.querySelector('[data-paper]').setAttribute('aria-valuetext',num(settings.paper)+' миллиметров на зуб');
    wrapper.querySelector('[data-paper-result]').textContent=
      `На листе d₂ = 36 зубьев × ${num(settings.paper)} мм/зуб = ${num(36*settings.paper)} мм. OA = ${num(12*settings.paper)} мм.`;
  }
  const status=wrapper.querySelector('[data-plan-reading]');
  if(level>=4) {
    const {readings,from,to,ratio}=planReadings(item,settings);
    const marks=readings.map(ray=>`K${ray.id==='0/3'?'₃':ray.id} = ${signed(ray.v)}`).join(' · ');
    let result='';
    if(item.speedOutputs) {
      if(level>=5) {
        const factor=(item.speedInput??item.modelOptions.inputRates[0])/readings.find(ray=>ray.id===from).v;
        result=item.speedOutputs.map(id=>`n<sub>${id}</sub> = ${signed(readings.find(ray=>ray.id===id).v*factor)} об/мин`).join(' · ');
      }
    } else {
      result=ratio===null?'Нулевой отрезок выхода. Отношение для выбранной системы не определено.':
        `i(${from} → ${to}) = ${signed(ratio)}`;
    }
    status.innerHTML=`<span>${marks} мм</span>${result?`<strong>${result}</strong>`:''}`;
  } else {
    status.textContent=level===0?'Размерная линия и стрелки скорости используют свои масштабы.':
      `Стрелка ${reference}${reference}′ задаёт масштаб скоростей на листе. При её изменении все скорости на этом плане меняются пропорционально.`;
  }
  wrapper.querySelector('[data-baseline]').hidden=settings.height===item.polarHeight&&
    settings.arrow===planReference(item)&&settings.paper===1&&!settings.zero;
}

export function paperDiameter(paper=1) {
  const center=111, size=1.25*paper, y=q=>115-q*size;
  return `<svg viewBox="0 0 310 129" class="plan-drawing paper-diameter" role="img" aria-label="Размерная линия диаметра сателлита 2 в задаче 158">
    <line x1="120" y1="${y(0)}" x2="261" y2="${y(0)}" class="plan-guide"/>
    <line x1="${center}" y1="${y(12)}" x2="${center}" y2="${y(48)}" class="plan-ray teal"/>
    <line x1="${center-11}" y1="${y(12)}" x2="${center+11}" y2="${y(12)}" class="plan-ray teal"/>
    <line x1="${center-11}" y1="${y(48)}" x2="${center+11}" y2="${y(48)}" class="plan-ray teal"/>
    <line x1="${center-11}" y1="${y(30)}" x2="222" y2="${y(30)}" class="plan-guide"/>
    <text x="146" y="${(y(12)+y(48))/2-5}" class="plan-label">d₂ = ${num(36*paper)} мм</text>
    <text x="230" y="${y(30)+4}" class="plan-label">Ось B</text>
    <text x="230" y="${y(0)+4}" class="plan-label">Центр O</text>
    <text x="57" y="${y(12)+4}" class="plan-label">A</text>
  </svg>`;
}
