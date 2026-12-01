import { tasks, groups, num, mm, symbol, symbols } from './content.js';
import { lessons, labs, route } from './lessons.js';
import { diagram, metrics, player, toothDetail } from './diagrams.js';
import { transmissions, examPractice, plans, planReference } from './transmission.js';
import { classTransmissions } from './practice.js';
import { axialView, bindAxial } from './axial.js';
import { courseLessons } from './course.js';
import { graphicLesson, geometryMotion, bindGeometryMotion, scaleCard, syncScaleCard, paperDiameter } from './geometry.js';

const main = document.querySelector('main');
const storeKey = 'gear-lab-v1';
const fresh = () => ({ solved: [], transmission: [], lessonTests: [], mock: null });
function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(storeKey)) }; }
  catch { return fresh(); }
}
let state = load();
const save = () => {
  try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch {}
  updateProgress();
};
let cleanup = [];
let page = '';
const dispose = () => {
  cleanup.forEach(fn => fn());
  cleanup = [];
};
const pick = (list, id) => list.find(item => item.id === id) ?? list[0];
const esc = (s) => String(s).replace(/[&<>"']/g, char=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[char]);
const math = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<sub>$1</sub>');
const formula = (s) => `<div class="formula">${s.split('\n').map(line=>`<div>${math(line)}</div>`).join('')}</div>`;
const valuesText = (key,value) => `${math(symbol(key))} = ${num(value)}${mm(key)?' мм':''}`;
const smallArrow = '<span aria-hidden="true">↗</span>';
const options = (items, current) => items.map(([key,label])=>`<option value="${esc(key)}"${key===current?' selected':''}>${esc(label)}</option>`).join('');
const taskShort = (item) => `${groups[item.group].short} №${item.n}`;
const directoryLink = (target,item, label, selected, solved=false) => `<a href="#${target}/${item.id}" class="directory-link"${selected?' aria-current="page"':''}><span>${label}</span>${solved?'<span class="done-mark" aria-label="Пройдено">✓</span>':''}</a>`;

function updateProgress() {
  const count=state.solved.length;
  document.querySelector('#progress-count').textContent=`${count} / ${tasks.length}`;
  document.querySelector('#progress-bar').value=count;
  const local=main.querySelector('#local-progress');
  if(local) local.textContent=`${count} из ${tasks.length} решено`;
}

function setupStage(type, cfg, onOrbitFrame) {
  const root=main.querySelector('[data-stage]');
  const scene=player(root,type,cfg,onOrbitFrame);
  cleanup.push(scene.destroy);
  return scene;
}
function stageShell(caption, { compact=false, extra='' } = {}) {
  return `<div class="stage${compact?' compact':''}" data-stage>
    <div class="figure-top"><span class="figure-marker"></span><span>${caption}</span></div>
    <div class="plot"></div>
    <div class="player">
      <div class="player-buttons"><button class="button primary play" type="button" data-play><span aria-hidden="true">▶</span> Пуск</button>
        <button class="button icon" type="button" data-reset aria-label="Сначала" title="Сначала">↺</button></div>
      <label class="timeline"><span class="sr-only">Время анимации</span><input type="range" min="0" max="12" step="0.05" value="0"><span class="clock">0 с</span></label>
      <label class="speed"><span class="sr-only">Скорость анимации</span><select data-speed>${options([['0.25','0,25×'],['0.5','0,5×'],['1','1×'],['1.5','1,5×'],['2','2×']],'1')}</select></label>
    </div>
    ${extra}
  </div>`;
}

function home() {
  const overview=[20,40,4];
  const metricsNow=metrics(overview);
  return {
    html:`<section class="hero"><div class="hero-inner"><div class="hero-copy">
      <p class="hero-meta">Подготовка к КР по кинематике</p>
      <h1>Зубчатые<br>механизмы</h1>
      <p class="lede">Запускай шестерни, подставляй числа по рисунку и строй план скоростей шаг за шагом.</p>
      <div class="actions"><a class="button hero-button" href="#learn">Начать с нуля</a><a class="button outline light" href="#mock">Пробная КР ${smallArrow}</a></div>
      </div><div class="hero-figure">${stageShell('Внешнее зацепление · вид вдоль осей')}</div></div>
    </section>
    <section class="home-content">
      <div class="format-head"><div><h2>Что будет на контрольной</h2><p>90 минут · 2–3 листа А4 и чертёжные инструменты</p></div><a href="#mock" class="plain-link">Формат пробной КР ${smallArrow}</a></div>
      <div class="exam-grid">
        <a class="exam-panel" href="#tasks"><div class="panel-index">1</div><div><h3>Параметры зацепления</h3><p>На КР — 5 коротких задач. Для подготовки здесь все 29 вариантов из АУД и ДЗ.</p><strong>Открыть задачи ${smallArrow}</strong></div></a>
        <a class="exam-panel" href="#transmissions"><div class="panel-index part-two">2</div><div><h3>Передаточные отношения</h3><p>На КР — 2 схемы, включая планетарную. Каждую решаем формулами и планом скоростей.</p><strong>Научиться строить план ${smallArrow}</strong></div></a>
      </div>
      <section class="route"><div><h2>С чего начать</h2><p>Пять уроков вводят обозначения, формулы и проверку. Затем переходи к схемам и решению на бумаге.</p><a class="plain-link" href="#lab">Открыть лабораторию механизмов ${smallArrow}</a></div>
      <ol>
        ${route.map(([title,body,time])=>`<li><div><strong>${title}</strong><p>${body}</p></div><span>${time}</span></li>`).join('')}
        <li><div><strong>Построй два плана скоростей</strong><p>Разбери общий вал и планетарный механизм. Затем повтори чертёж на А4 без подсказок.</p></div><span>40–60 мин</span></li>
      </ol></section>
    </section>`,
    mount:()=>setupStage('pair',{dimensions:overview,focus:['a','z1','z2','u'],visible:['a','z1','z2','u'],values:metricsNow,highlight:false,time:0}),
  };
}

function taskDirectory(current) {
  return `<aside class="directory task-directory" aria-label="Список задач">
    <div class="side-head"><h2>Часть 1</h2><span id="local-progress"></span><button type="button" class="directory-toggle" aria-expanded="false">Выбрать задачу</button></div>
    ${Object.entries(groups).map(([id,group])=>`<section class="task-group"><h3>${group.title}</h3><p>${math(group.detail)}</p><div class="number-grid">
      ${tasks.filter(t=>t.group===id).map(t=>`<a href="#tasks/${t.id}" aria-label="${taskShort(t)}${state.solved.includes(t.id)?', решено':''}" class="number-cell${state.solved.includes(t.id)?' solved':''}"${t.id===current.id?' aria-current="page"':''}>${t.n}${state.solved.includes(t.id)?'<span></span>':''}</a>`).join('')}
    </div></section>`).join('')}
    <a class="directory-link forward" href="#transmissions"><span>Ко второй части</span>${smallArrow}</a>
  </aside>`;
}

function answerForm(fields, title = 'Проверить ответ') {
  return `<form class="answer-form" novalidate><div class="answer-inputs">${fields.map((field,i)=>`<label class="answer-field"><span class="math-symbol">${math(field.label)}${field.unit?` <small>${esc(field.unit)}</small>`:''}</span><input name="number-${i}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(field.accessible)}" placeholder="Ответ"></label>`).join('')}</div>
    <button class="button primary" type="submit">${title}</button><p class="answer-status" role="status"></p></form>`;
}

function parseAnswer(raw) {
  const str=raw.trim().replace(/[−–]/g,'-').replaceAll(',','.').replaceAll(' ','').replace(/pi/gi,'π');
  const part='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  if(new RegExp(`^${part}$`).test(str)) return Number(str);
  const frac=str.match(new RegExp(`^(${part})/(\\d+(?:\\.\\d+)?)$`));
  if(frac) return Number(frac[1])/Number(frac[2]);
  if(str==='π'||str==='+π') return Math.PI;
  if(str==='-π') return -Math.PI;
  const pi=str.match(new RegExp(`^(${part})\\*?π(?:/(\\d+(?:\\.\\d+)?))?$`)) ??
    str.match(new RegExp(`^π\\*(${part})(?:/(\\d+(?:\\.\\d+)?))?$`));
  return pi ? Number(pi[1])*Math.PI/Number(pi[2]??1) : NaN;
}
function grade(value, target) {
  if (!Number.isFinite(value)) return 'invalid';
  if (Math.abs(value-target.value)<=0.0051) return 'correct';
  if (target.alt!==undefined && Math.abs(value-target.alt)<=0.0051) return 'alternate';
  return 'wrong';
}
function bindAnswer(form, fields, onSuccess) {
  form.addEventListener('submit', event=>{
    event.preventDefault();
    const data=new FormData(form);
    const results=fields.map((field,i)=>grade(parseAnswer(String(data.get('number-'+i))),field));
    results.forEach((result,i)=>form.elements['number-'+i].setAttribute('aria-invalid',String(result==='invalid'||result==='wrong')));
    const status=form.querySelector('.answer-status');
    if (results.includes('invalid')) {
      status.textContent='Запиши число без единиц. Для шага можно использовать π, например 4π.';
      status.dataset.result='wrong';
      return;
    }
    if (results.includes('wrong')) {
      const names=fields.filter((_,i)=>results[i]==='wrong').map(field=>field.accessible);
      status.textContent=names.length===1?`Перепроверь: ${names[0].toLowerCase()}. Можно открыть подсказку.`:'Перепроверь вычисления. Можно открыть подсказку или посмотреть первый шаг.';
      status.dataset.result='wrong';
      return;
    }
    status.textContent=results.includes('alternate')?'Верно для буквальной подстановки округлённых данных. В разборе показан и вариант с целыми зубьями.':'Верно. Ответ сохранён в прогрессе.';
    status.dataset.result='correct';
    onSuccess();
  });
}

function stepper(steps, step, final = null, nextLink = '') {
  const end=steps.length-1;
  const current=steps[step];
  return `<div class="stepper-head"><div class="step-chips" aria-label="Номера шагов">${steps.map((_,i)=>`<button type="button" data-step="${i}"${i===step?' aria-current="step"':''} aria-label="Шаг ${i+1}">${i+1}</button>`).join('')}</div><span>Шаг ${step+1} из ${steps.length}</span></div>
    <div class="step-text"><h3>${current.title}</h3><p>${current.body??current.story}</p>${formula(current.formula)}
    <button type="button" class="visual-jump" data-show-visual>Посмотреть на схеме ↗</button>
    ${step===end&&final?final:''}</div>
    <div class="step-controls"><button class="button outline" type="button" data-step="${step-1}"${step===0?' disabled':''}>← Назад</button>
    ${step===end&&nextLink?nextLink:`<button class="button primary" type="button" data-step="${step+1}"${step===end?' disabled':''}>Следующий шаг →</button>`}</div>`;
}

function practiceStep(item,index,completed) {
  const {checkpoints}=item;
  const step=checkpoints[index];
  const last=index===checkpoints.length-1;
  const correctMessage=last?'Верно. Сравни отрезки на плане и введи итоговый ответ.':'Верно. Сверь своё построение с планом.';
  const status=completed.has(index)?`<p class="answer-status" data-result="correct">${correctMessage}</p>`:
    `<form data-checkpoint-form>
      <label class="answer-field"><span>${math(step.label)}${step.unit?` <small>${step.unit}</small>`:''}</span>
        <input name="checkpoint" inputmode="decimal" type="text" autocomplete="off" spellcheck="false" aria-describedby="checkpoint-status">
      </label>
      <button class="button primary" type="submit">Проверить шаг</button>
      <p id="checkpoint-status" class="answer-status" role="status"></p>
    </form>
    <details class="hint"><summary>Подсказка к шагу</summary><p>${step.hint}</p></details>`;
  return `<div class="stepper-head"><strong tabindex="-1" aria-current="step">Шаг ${index+1} из ${checkpoints.length}</strong></div>
    <div class="step-text checkpoint"><h3>${step.title}</h3><p>${step.question}</p>
      ${status}<button type="button" class="visual-jump" data-show-visual>Посмотреть на плане ↗</button>
    </div>
    <div class="step-controls">
      <button class="button outline" type="button" data-step="${index-1}"${index===0?' disabled':''}>← Назад</button>
      <button class="button primary" type="button" ${last?'data-practice-go':`data-step="${index+1}"`}${completed.has(index)?'':' disabled'}>${last?'К итоговому ответу ↑':'Следующий шаг →'}</button>
    </div>`;
}

function taskPage(id) {
  const item=pick(tasks,id);
  const labels=item.answers.map(a=>({ ...a, label:symbol(a.key), accessible:symbols[a.key], unit:mm(a.key)?'мм':'' }));
  const group=groups[item.group];
  const index=tasks.indexOf(item);
  const initial=Object.keys(item.given);
  const physical=metrics(item.dimensions);
  const note=item.note?'<small class="schematic-note">На рисунке показана модель с целыми числами зубьев.</small>':'';
  const results=item.answers.map(a=>a.expression ? `${symbol(a.key)} = ${a.expression} ≈ ${num(a.value,2)} мм` : `${symbol(a.key)} = ${num(a.value)}${mm(a.key)?' мм':''}`).join('\n');
  const end=`<div class="solution-answer"><strong>Ответ</strong>${formula(results)}<p>${math(item.check)}</p>${item.note?`<p class="note">${item.note}</p>`:''}</div>`;
  return {
    html:`<div class="workbench">${taskDirectory(item)}<article class="work-body">
      <div class="page-meta"><span>${taskShort(item)}</span><span>${item.group==='aud'?'стр. '+(item.n+4):group.page}${item.group==='aud'?', сборник АУД':', сборник ДЗ'}</span></div>
      <h1>${item.title}</h1>
      <div class="task-grid">
        <section class="exercise">
          <p class="context">Два стандартных прямозубых колеса с внешним зацеплением. Колесо 1 ведущее.</p>
          <div class="givens"><h2>Дано</h2><ul>${Object.entries(item.given).map(([key,value])=>`<li data-given="${key}" title="${symbols[key]}">${valuesText(key,value)}</li>`).join('')}</ul></div>
          <div class="find"><h2>Найти</h2><p>${labels.map(a=>`${math(a.label)} — ${a.accessible.toLowerCase()}`).join('<br>')}</p></div>
          ${answerForm(labels)}
          <details class="hint"><summary>Подсказка</summary><p>Начни отсюда. ${item.steps[0].body}</p></details>
          <button class="button outline solution-toggle" type="button" aria-expanded="false" aria-controls="solution">Открыть пошаговое решение</button>
          <section class="solution" id="solution" hidden></section>
        </section>
        <div class="visual-stack">
          ${stageShell('Схема зацепления',{extra:`<div id="tooth-zoom"></div>${note}<p class="figure-caption" id="figure-caption">Пунктир показывает делительные окружности. Размеры из условия отмечены на схеме.</p>`})}
        </div>
      </div>
      <div class="pagination">${index>0?`<a class="button outline" href="#tasks/${tasks[index-1].id}">← ${taskShort(tasks[index-1])}</a>`:'<span></span>'}
      ${index<tasks.length-1?`<a class="button outline" href="#tasks/${tasks[index+1].id}">${taskShort(tasks[index+1])} →</a>`:'<a class="button outline" href="#transmissions">Часть 2 →</a>'}</div>
    </article></div>`,
    mount:()=>{
      const base={dimensions:item.dimensions,focus:[],visible:initial,values:item.given,highlight:false};
      const scene=setupStage('pair',base);
      const directory=main.querySelector('.task-directory');
      const directoryToggle=directory.querySelector('.directory-toggle');
      directoryToggle.addEventListener('click',()=>{
        const open=directory.classList.toggle('is-open');
        directoryToggle.setAttribute('aria-expanded',String(open));
        directoryToggle.textContent=open?'Свернуть список':'Выбрать задачу';
      });
      const section=main.querySelector('#solution');
      const caption=main.querySelector('#figure-caption');
      const zoom=main.querySelector('#tooth-zoom');
      zoom.innerHTML=toothDetail(initial,item.given);
      let current=0;
      const showStep=()=>{
        const step=item.steps[current];
        const focus=step.focus;
        section.innerHTML=stepper(item.steps,current,end);
        const values=Object.fromEntries(focus.filter(key=>key in physical).map(k=>[k,physical[k]]));
        scene.update({...base,focus,visible:focus,values,highlight:true});
        zoom.innerHTML=toothDetail(focus,values);
        caption.innerHTML='На рисунке в этом шаге: '+focus.map(key=>math(symbol(key))).join(', ')+'.';
        main.querySelectorAll('[data-given]').forEach(el=>el.classList.toggle('emphasized',focus.includes(el.dataset.given)));
      };
      const toggle=main.querySelector('.solution-toggle');
      toggle.addEventListener('click',()=>{
        section.hidden=!section.hidden;
        toggle.setAttribute('aria-expanded',String(!section.hidden));
        toggle.textContent=section.hidden?'Открыть пошаговое решение':'Свернуть решение';
        if(!section.hidden) showStep();
        else {
          scene.update(base);
          zoom.innerHTML=toothDetail(initial,item.given);
          caption.textContent='Пунктир показывает делительные окружности. Размеры из условия отмечены на схеме.';
          main.querySelectorAll('.givens .emphasized').forEach(el=>el.classList.remove('emphasized'));
        }
      });
      section.addEventListener('click',event=>{
        if(event.target.closest('[data-show-visual]')) {
          main.querySelector('.visual-stack').scrollIntoView({block:'start'});
          return;
        }
        const button=event.target.closest('[data-step]');
        if(!button||button.disabled) return;
        current=Number(button.dataset.step);
        showStep();
        section.querySelector('[aria-current="step"]').focus({preventScroll:true});
      });
      bindAnswer(main.querySelector('form'),labels,()=>{
        if(!state.solved.includes(item.id)) state.solved.push(item.id);
        const cell=main.querySelector('.number-cell[aria-current]');
        cell.classList.add('solved');
        cell.setAttribute('aria-label',taskShort(item)+', решено');
        if(!cell.querySelector('span')) cell.append(document.createElement('span'));
        save();
      });
    }
  };
}

function lessonPage(id) {
  const lesson=pick(lessons,id);
  const i=lessons.indexOf(lesson);
  const configs=[[30,120,3],[20,90,4],[32,60,3],[20,40,4],[23,57,4]];
  const dimensions=configs[i], values=metrics(dimensions);
  const [question, choices, correct, feedback]=lesson.test;
  return {
    html:`<div class="workbench">
      <aside class="directory"><div class="side-head"><h2>Курс с нуля</h2></div>
        ${lessons.map((l,index)=>directoryLink('learn',l,`<b>${index+1}.</b> ${l.title}`,l===lesson,state.lessonTests.includes(l.id))).join('')}
        <a class="directory-link forward" href="#tasks">К задачам ${smallArrow}</a>
      </aside>
      <article class="work-body lesson">
        <div class="page-meta"><span>Урок ${i+1} из ${lessons.length}</span><span>${lesson.time}</span></div>
        <h1>${lesson.title}</h1>
        <div class="task-grid">
          <div class="lesson-text"><h2>${lesson.question}</h2><p>${lesson.intro}</p><p>${lesson.observation}</p>
            ${formula(lesson.formula)}
            <section class="worked-example"><h3>На числах</h3><p>${lesson.example}</p></section>
          </div>
          <div class="visual-stack">${stageShell('Смотри и проверяй',{extra:toothDetail(lesson.focus,values)})}</div>
        </div>
        <section class="knowledge"><h2>Проверь себя</h2><p>${question}</p><div class="choices">${choices.map((c,k)=>`<button type="button" class="button outline" data-choice="${k}">${c}</button>`).join('')}</div><p class="answer-status" role="status"></p></section>
        <p class="source-note">По материалам курса · ${lesson.sources}</p>
        <div class="pagination"><a class="button outline" href="#tasks/${lesson.practice}">Решить связанную задачу</a>
        <a class="button primary" href="${i+1<lessons.length?'#learn/'+lessons[i+1].id:'#transmissions'}">${i+1<lessons.length?'Следующий урок':'Перейти к части 2'} →</a></div>
      </article>
    </div>`,
    mount:()=>{
      setupStage('pair',{dimensions,focus:lesson.focus,visible:lesson.focus,values,highlight:false});
      const status=main.querySelector('.knowledge .answer-status');
      main.querySelector('.choices').addEventListener('click',event=>{
        const button=event.target.closest('[data-choice]');
        if(!button) return;
        const success=Number(button.dataset.choice)===correct;
        status.textContent=`${success?'Верно.':'Попробуй ещё раз.'} ${feedback}`;
        status.dataset.result=success?'correct':'wrong';
        if(success&&!state.lessonTests.includes(lesson.id)) {
          state.lessonTests.push(lesson.id);
          const link=main.querySelector('.directory-link[aria-current]');
          link.insertAdjacentHTML('beforeend','<span class="done-mark" aria-label="Пройдено">✓</span>');
          save();
        }
      });
    }
  };
}

function transmissionPage(id) {
  const item=id&&id!=='geometry'?pick(transmissions,id):graphicLesson;
  const intro=item===graphicLesson;
  const classroom=classTransmissions.includes(item);
  const authored=examPractice.includes(item);
  const fields=item.fields.map(([label,value,unit])=>({label,value,unit,accessible:
    ({'i':'Передаточное отношение','a':'Межосевое расстояние','n':'Частота вращения','φ':'Угол поворота'}[label[0]]??label)}));
  const otherCases=transmissions.filter(example=>!example.source&&!examPractice.includes(example));
  const figureCaption=item.focusLegend?.join('. ') ??
    (item.id==='planet'?'Венец закреплён. A — контакт с солнцем, B — ось сателлита, C — контакт с венцом.':
      'Пунктир показывает оси и делительные окружности. Буквы отмечают полюсы зацепления.');
  return {
    html:`<div class="workbench">
      <aside class="directory transmission-directory">
        <div class="side-head"><h2>Часть 2</h2></div>
        <a class="directory-link course-entry" href="#course">Мини-курс по решению задач ${smallArrow}</a>
        ${directoryLink('transmissions',graphicLesson,graphicLesson.short,intro)}
        ${otherCases.map(tr=>directoryLink('transmissions',tr,tr.short,tr===item,state.transmission.includes(tr.id))).join('')}
        <details class="class-directory" open>
          <summary>Авторские задачи · уровень КР</summary>
          ${examPractice.map(tr=>directoryLink('transmissions',tr,tr.short,tr===item,state.transmission.includes(tr.id))).join('')}
        </details>
        <details class="class-directory"${classroom&&!matchMedia('(max-width: 790px)').matches?' open':''}>
          <summary>Задачи с практик <span>${classTransmissions.length}</span></summary>
          ${classTransmissions.map(tr=>directoryLink('transmissions',tr,tr.short,tr===item,state.transmission.includes(tr.id))).join('')}
        </details>
        <a class="directory-link forward" href="#mock">Пробная КР ${smallArrow}</a>
      </aside>
      <article class="work-body">
        <div class="page-meta"><span>Передаточные отношения</span><span>${intro?'Графический метод':classroom?'С практики':authored?'Авторская задача':'Учебный пример'}</span></div>
        <h1>${item.title}</h1>
        ${intro?`<div class="geo-brief">
          <a class="plain-link" href="#course">Начать мини-курс с аналитического метода ${smallArrow}</a>
          <p>На чертеже встречаются три длины в миллиметрах. Они отвечают на разные вопросы.</p>
          <dl><div><dt>Где точка</dt><dd>Радиусы и расстояния откладываем в масштабе схемы.</dd></div>
          <div><dt>Как быстро точка движется</dt><dd>Длина стрелки задаёт масштаб линейных скоростей.</dd></div>
          <div><dt>Как сравнить вращение</dt><dd>Общая высота от Π позволяет сравнить наклоны по отрезкам.</dd></div></dl>
        </div>`:''}
        <div class="task-grid transmission-grid">
          <section class="exercise">
            <p class="context">${item.input}</p><p><strong>${item.target}</strong></p>
            ${intro?geometryMotion():`${answerForm(fields)}
              <details class="hint"><summary>Подсказка</summary><p>${item.graphic[0].story}</p></details>
              <div class="method-switch" aria-label="Способ решения">${authored?'<button class="button outline" data-method="practice" type="button" aria-pressed="false">Решать по шагам</button>':''}<button class="button outline" data-method="algebra" type="button" aria-pressed="false">Аналитически</button><button class="button outline" data-method="graphic" type="button" aria-pressed="false">Графически</button></div>`}
            <section class="solution" id="trans-solution" hidden></section>
          </section>
          <div class="visual-stack">
            <section id="plan-wrap" class="plan-wrap" hidden>
              <h2>Планы скоростей</h2>
              <div class="geo-mobile-nav">
                <button class="button outline" type="button" data-geo-prev aria-label="Предыдущий шаг">←</button>
                <span data-geo-status></span>
                <button class="button outline" type="button" data-geo-next aria-label="Следующий шаг">→</button>
                <button class="button outline" type="button" data-geo-reading>К объяснению</button>
              </div>
              <p>На плане линейных скоростей по вертикали читаем положение точки, по горизонтали её скорость. На плане угловых скоростей измеряем отрезки от общего нуля.</p>
              ${item.classScale?'<div data-paper-diagram></div>':''}
              <div id="plan"></div>
              ${scaleCard(item)}
            </section>
            <div class="transmission-views">
              <div class="transmission-pair">
                ${stageShell('Шестерни · вид вдоль валов',{extra:`<p class="figure-caption">${figureCaption}</p>`})}
                ${axialView(item)}
              </div>
            </div>
          </div>
        </div>
        ${intro?`<section class="ready geo-quiz"><h2>Проверь, что понял принцип</h2>
          <p>Если для той же схемы уменьшить длину первой стрелки вдвое, что станет с передаточным отношением?</p>
          <div class="actions"><button class="button outline" type="button" data-geo-quiz="same">Останется прежним</button>
          <button class="button outline" type="button" data-geo-quiz="half">Уменьшится вдвое</button></div>
          <p data-geo-quiz-result role="status"></p></section>
          <div class="geo-links"><a class="button primary" href="#transmissions/class-158">№158 и 36 мм на доске ${smallArrow}</a>
          <a class="button outline" href="#transmissions/class-156">№156 · водило и сателлит ${smallArrow}</a></div>`:
        `<section class="ready"><h2>Что начертить на КР</h2><ol>
          <li>Отложи радиусы и положения точек в одном масштабе. Определи неподвижные точки и полюсы зацепления.</li>
          <li>Для каждого звена найди две известные скорости. Построй прямую через концы этих векторов. Точка неподвижной оси задаёт нулевой вектор.</li>
          <li>Перенеси наклоны к одному полюсу. Раздели подписанные горизонтальные отрезки с учётом знаков.</li>
        </ol><a class="plain-link" href="#transmissions/geometry">Почему работают эти три шага ${smallArrow}</a></section>`}
        ${authored?'':`<p class="source-note">${item.source?esc(item.source)+'. Перерисовано для тренажёра.':'Метод по лекции «Графический анализ РМ» и записям с практик.'}</p>`}
      </article></div>`,
    mount:()=>{
      const onOrbitFrame=bindAxial(main.querySelector('[data-axial]'),main.querySelector('[data-stage] .timeline input'));
      setupStage(item.model??item.id,{lockCarrier:false,carrierFrame:false,labels:true,...item.modelOptions},onOrbitFrame);
      const section=main.querySelector('#trans-solution');
      const plan=main.querySelector('#plan');
      const wrapper=main.querySelector('#plan-wrap');
      const controls=wrapper.querySelector('[data-geo-controls]');
      const paper=wrapper.querySelector('[data-paper-diagram]');
      const buttons=Array.from(main.querySelectorAll('[data-method]'));
      const answer=main.querySelector('.exercise > .answer-form');
      const completed=new Set();
      const settings={height:item.polarHeight,arrow:planReference(item),paper:1,zero:null};
      let method=intro?'graphic':null,current=0;
      const draw=()=>{
        if(method!=='graphic'&&method!=='practice') return;
        const practice=method==='practice';
        let level;
        if(practice) {
          const revealed=completed.has(current)?current:current-1;
          level=revealed===item.checkpoints.length-1?5:item.checkpoints[revealed]?.level??0;
        } else level=item.graphic[current].level;
        plan.innerHTML=plans(item,level,practice?{}:settings);
        if(practice) controls.hidden=true;
        else syncScaleCard(controls,item,level,settings);
        if(paper) {
          paper.hidden=level!==0&&settings.paper===1;
          if(!paper.hidden) paper.innerHTML=paperDiameter(settings.paper);
        }
      };
      const show=()=>{
        section.hidden=false;
        wrapper.hidden=method==='algebra';
        const practice=method==='practice';
        const steps=practice?item.checkpoints:item[method];
        const end=`<div class="solution-answer"><strong>Ответ</strong>${formula(item.result)}</div>`;
        section.innerHTML=practice?practiceStep(item,current,completed):stepper(steps,current,end);
        wrapper.querySelector('[data-geo-prev]').disabled=current===0;
        wrapper.querySelector('[data-geo-next]').disabled=current===steps.length-1||(practice&&!completed.has(current));
        wrapper.querySelector('[data-geo-status]').textContent=`Шаг ${current+1} из ${steps.length}`;
        draw();
      };
      for(const [which,delta] of [['prev',-1],['next',1]]) {
        wrapper.querySelector(`[data-geo-${which}]`).addEventListener('click',()=>{
          current+=delta;
          show();
        });
      }
      wrapper.querySelector('[data-geo-reading]').addEventListener('click',()=>{
        section.scrollIntoView({block:'start'});
        section.querySelector('[aria-current="step"]').focus({preventScroll:true});
      });
      ['height','arrow','paper'].forEach(key=>{
        controls.querySelector(`[data-${key}]`)?.addEventListener('input',event=>{
          settings[key]=Number(event.currentTarget.value);
          draw();
        });
      });
      controls.querySelector('[data-plan-zero]')?.addEventListener('change',event=>{
        settings.zero=event.currentTarget.value||null;
        draw();
      });
      buttons.forEach(button=>button.addEventListener('click',()=>{
        const choice=button.dataset.method;
        if(method===choice) return;
        method=choice;
        current=0;
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        show();
      }));
      section.addEventListener('click',event=>{
        if(event.target.closest('[data-show-visual]')) {
          main.querySelector('.visual-stack').scrollIntoView({block:'start'});
          return;
        }
        if(event.target.closest('[data-practice-go]')) {
          answer.querySelector('input').focus();
          return;
        }
        const button=event.target.closest('[data-step]');
        if(!button||button.disabled) return;
        current=Number(button.dataset.step);
        show();
        section.querySelector('[aria-current="step"]').focus({preventScroll:true});
      });
      if(authored) section.addEventListener('submit',event=>{
        const form=event.target;
        if(!form.matches('[data-checkpoint-form]')) return;
        event.preventDefault();
        const input=form.elements.checkpoint;
        const result=grade(parseAnswer(input.value),item.checkpoints[current]);
        if(result!=='correct') {
          const status=form.querySelector('.answer-status');
          input.setAttribute('aria-invalid','true');
          status.dataset.result='wrong';
          status.textContent=result==='invalid'?'Введи число без единиц.':'Перепроверь число и знак. Можно открыть подсказку к шагу.';
          input.focus();
          return;
        }
        completed.add(current);
        show();
        section.querySelector('.step-controls .primary').focus({preventScroll:true});
      });
      if(intro) {
        cleanup.push(bindGeometryMotion(main.querySelector('.geo-motion')));
        main.querySelectorAll('[data-geo-quiz]').forEach(button=>button.addEventListener('click',()=>{
          const correct=button.dataset.geoQuiz==='same';
          const result=main.querySelector('[data-geo-quiz-result]');
          result.className=correct?'answer-ok':'answer-error';
          result.textContent=correct?'Верно. Вдвое уменьшатся оба отрезка, которые делим друг на друга.':
            'Проверь на последнем шаге. Сдвинь ползунок стрелки с 36 до 18 мм и посмотри на оба отрезка и их отношение.';
        }));
        show();
        return;
      }
      bindAnswer(answer,fields,()=>{
        if(!state.transmission.includes(item.id)) {
          state.transmission.push(item.id);
          main.querySelector('.directory-link[aria-current]').insertAdjacentHTML('beforeend','<span class="done-mark" aria-label="Пройдено">✓</span>');
          save();
        }
      });
    },
  };
}

function coursePage(id) {
  const lesson=pick(courseLessons,id);
  const {example,steps,check}=lesson;
  const number=courseLessons.indexOf(lesson)+1;
  const next=courseLessons[number];
  const graphical=lesson.method==='Графически';
  const canChangeFrame=!graphical&&example.model==='planet';
  const nextLink=`<a class="button primary" href="#${next?'course/'+next.id:'transmissions/class-160'}">${next?'Следующий урок':'Решить №160 самостоятельно'} →</a>`;
  const solved=()=>state.lessonTests.includes(lesson.id);
  const quiz=()=>`<section class="course-check">
    <h4>Проверь себя</h4><p>${check.prompt}</p>
    <div class="choices">${check.choices.map((choice,i)=>`<button class="button outline" type="button" data-course-choice="${i}">${choice}</button>`).join('')}</div>
    <p class="answer-status" role="status"${solved()?' data-result="correct"':''}>${solved()?check.feedback:''}</p>
  </section>`;
  return {
    html:`<div class="workbench">
      <aside class="directory course-directory">
        <div class="side-head"><h2>Мини-курс</h2></div>
        ${courseLessons.map((item,i)=>directoryLink('course',item,`<b>${i+1}.</b> ${item.method} · ${item.short}`,item===lesson,state.lessonTests.includes(item.id))).join('')}
        <a class="directory-link forward" href="#transmissions">К задачам ${smallArrow}</a>
      </aside>
      <article class="work-body course">
        <div class="page-meta"><span>Урок ${number} из ${courseLessons.length}</span><span>${lesson.method}</span></div>
        <h1>${lesson.title}</h1>
        <p class="context">${lesson.goal}</p>
        <details class="hint course-condition"><summary>Условие задачи</summary><p>${example.input}</p><p><strong>${example.target}</strong></p></details>
        <div class="task-grid course-grid">
          <section class="solution course-steps" aria-label="Шаги урока"></section>
          <section class="course-visuals" aria-label="Схема и построение">
            <div class="course-cue"><strong>На схеме</strong><p data-course-cue aria-live="polite"></p></div>
            <div class="course-diagram-grid${graphical?' with-plan':''}">
              <div class="course-views">
                <div class="method-switch" role="group" aria-label="Вид схемы">
                  <button class="button outline" type="button" data-course-view="side" aria-pressed="true">Вид сбоку</button>
                  <button class="button outline" type="button" data-course-view="motion" aria-pressed="false">Анимация</button>
                </div>
                <div data-course-panel="side">${axialView(example)}</div>
                <div data-course-panel="motion" hidden>
                  ${canChangeFrame?`<button type="button" class="button outline course-frame" data-course-frame aria-pressed="false">Вид с водила</button>`:''}
                  ${stageShell('Шестерни · вид вдоль валов')}
                </div>
              </div>
              ${graphical?'<div class="course-plan" data-course-plan></div>':''}
            </div>
            <div class="course-return"><button class="button outline" type="button" data-course-return>К объяснению ↑</button></div>
          </section>
        </div>
        <div class="pagination">
          <a class="button outline" href="#transmissions/${example.id}">Задача для практики ${smallArrow}</a>
        </div>
      </article>
    </div>`,
    mount:()=>{
      const article=main.querySelector('.course');
      const section=article.querySelector('.course-steps');
      const visual=article.querySelector('.course-visuals');
      const plan=visual.querySelector('[data-course-plan]');
      const cue=visual.querySelector('[data-course-cue]');
      const frameButton=visual.querySelector('[data-course-frame]');
      const options={labels:true, ...example.modelOptions};
      const scene=setupStage(example.model,options);
      let index=0, frame=false;
      const highlight=()=>{
        for(const node of visual.querySelectorAll('svg [data-scheme]')) {
          node.dataset.courseHighlight=String(steps[index].focus.includes(node.dataset.scheme));
        }
      };
      const showView=view=>{
        visual.querySelectorAll('[data-course-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.courseView===view)));
        visual.querySelectorAll('[data-course-panel]').forEach(panel=>{panel.hidden=panel.dataset.coursePanel!==view;});
        if(view==='side') scene.pause();
      };
      const showFrame=relative=>{
        if(relative===frame) return;
        frame=relative;
        scene.update({...options,carrierFrame:frame});
        frameButton.setAttribute('aria-pressed',String(frame));
        frameButton.textContent=frame?'Вернуться к виду с корпуса':'Вид с водила';
        highlight();
      };
      const show=()=>{
        const step=steps[index];
        section.innerHTML=stepper(steps,index,quiz(),nextLink);
        cue.textContent=step.cue;
        if(canChangeFrame) {
          showFrame(Boolean(step.frame));
          if(step.frame) showView('motion');
        }
        highlight();
        if(plan) plan.innerHTML=plans(example,step.level,{focus:step.planFocus});
      };
      article.addEventListener('click',event=>{
        const control=event.target.closest('button');
        if(!control||control.disabled) return;
        if(control.matches('[data-step]')) {
          index=Number(control.dataset.step);
          show();
          section.querySelector('[aria-current="step"]').focus({preventScroll:true});
        }
        if(control.matches('[data-show-visual]')) visual.scrollIntoView({block:'start'});
        if(control.matches('[data-course-return]')) {
          section.scrollIntoView({block:'start'});
          section.querySelector('[aria-current="step"]').focus({preventScroll:true});
        }
        if(control.matches('[data-course-view]')) showView(control.dataset.courseView);
        if(control===frameButton) showFrame(!frame);
        if(control.matches('[data-course-choice]')) {
          const correct=Number(control.dataset.courseChoice)===check.correct;
          const status=section.querySelector('.course-check .answer-status');
          status.dataset.result=correct?'correct':'wrong';
          status.textContent=correct?check.feedback:'Посмотри на выделенные детали и попробуй ещё раз.';
          if(correct&&!solved()) {
            state.lessonTests.push(lesson.id);
            save();
            main.querySelector('.course-directory [aria-current="page"]').insertAdjacentHTML('beforeend','<span class="done-mark" aria-label="Пройдено">✓</span>');
          }
        }
      });
      show();
    },
  };
}

function labPage(id) {
  const lab=pick(labs,id);
  const pair=lab.id==='pair', planet=lab.id==='planet', cycloid=lab.id==='cycloid';
  let dimensions=[20,40,4], carrierFrame=false, lockCarrier=false, inside=false, actionLine=false;
  const controls=pair?`<label>Зубья колеса 1 <output id="z1-out">20</output><input aria-label="Зубья колеса 1" type="range" id="lab-z1" min="18" max="40" step="1" value="20"></label>
    <label>Зубья колеса 2 <output id="z2-out">40</output><input aria-label="Зубья колеса 2" type="range" id="lab-z2" min="40" max="100" step="1" value="40"></label>
    <label class="check-line"><input type="checkbox" id="lab-action"> Показать линию зацепления</label>`:
    planet?`<label>Закреплённое звено<select id="lab-lock">${options([['ring','Венец 3'],['carrier','Водило H']],'ring')}</select></label>
      <label>Система отсчёта<select id="lab-frame">${options([['ground','Стойка'],['carrier','Водило H']],'ground')}</select></label>`:
    cycloid?`<label>Качение<select id="lab-cycloid">${options([['outside','Снаружи: эпициклоида'],['inside','Изнутри: гипоциклоида']],'outside')}</select></label>`:'';
  const isTransmission=transmissions.some(t=>t.id===lab.id);
  return {
    html:`<div class="workbench">
      <aside class="directory"><div class="side-head"><h2>Механизмы</h2></div>
      ${labs.map(item=>directoryLink('lab',item,item.label,item===lab)).join('')}
      <a class="directory-link forward" href="#transmissions"><span>Ко второй части</span>${smallArrow}</a></aside>
      <article class="work-body lab">
        <div class="page-meta"><span>Лаборатория механизмов</span></div><h1>${lab.title}</h1>
        <div class="task-grid">
          <div class="lesson-text"><p>${lab.text}</p>${formula(lab.formula)}<section class="worked-example"><h2>Что заметить</h2><p>${lab.observe}</p></section>
            ${controls?`<div class="lab-controls">${controls}</div>`:''}
            ${pair||planet?'<p class="lab-result" id="lab-result"></p>':''}
            ${isTransmission?`<a class="button outline" href="#transmissions/${lab.id}">Разобрать задачу ${smallArrow}</a>`:''}
          </div>
          <div class="visual-stack">${stageShell('Движение звеньев',{extra:'<p class="figure-caption">Риски на шестернях помогают следить за направлением и скоростью вращения.</p>'})}</div>
        </div>
      </article>
    </div>`,
    mount:()=>{
      const config=()=>({dimensions,focus:[],visible:['a','z1','z2','u'],values:metrics(dimensions),lineOfAction:actionLine,carrierFrame,lockCarrier,inside});
      const scene=setupStage(lab.id,config());
      const result=main.querySelector('#lab-result');
      const updateResult=()=>{
        if(pair) {
          const v=metrics(dimensions);
          result.innerHTML=math(`a = ${num(v.a)} мм · i[12] = −${num(v.u,3)} · u = ${num(v.u,3)}`);
        }
        if(planet) {
          const ground=lockCarrier?[120,-240,-60,0]:[120,-120,0,40];
          const readings=carrierFrame?ground.map(v=>v-ground[3]):ground;
          result.innerHTML=math(readings.map((v,i)=>`n[${['1','2','3','H'][i]}] = ${v>0?'+':''}${v}`).join(' · ')+' об/мин');
        }
      };
      const update=()=>{scene.update(config());updateResult();};
      if(pair) {
        ['z1','z2'].forEach((key,i)=>main.querySelector('#lab-'+key).addEventListener('input',event=>{
          dimensions[i]=Number(event.target.value);
          main.querySelector('#'+key+'-out').textContent=event.target.value;
          update();
        }));
        main.querySelector('#lab-action').addEventListener('change',event=>{actionLine=event.target.checked;update();});
      }
      if(planet) {
        main.querySelector('#lab-lock').addEventListener('change',event=>{lockCarrier=event.target.value==='carrier';update();});
        main.querySelector('#lab-frame').addEventListener('change',event=>{carrierFrame=event.target.value==='carrier';update();});
      }
      if(cycloid) main.querySelector('#lab-cycloid').addEventListener('change',event=>{inside=event.target.value==='inside';update();});
      updateResult();
    },
  };
}

const examDuration=90*60*1000;
function examItems(mock) {
  return [...mock.ids.map(id=>pick(tasks,id)),...transmissions.slice(0,2)];
}
function mockPage() {
  const mock=state.mock;
  const finished=mock?.finishedAt;
  const items=mock?examItems(mock):[];
  const question=(item,index)=>{
    const t=index<5;
    const fields=t?item.answers.map(a=>({...a,label:symbol(a.key),unit:mm(a.key)?'мм':''})):item.fields.map(([label,value,unit])=>({label,value,unit}));
    const parts=t?Object.entries(item.given).map(([key,value])=>valuesText(key,value)).join(' · '):item.input;
    const results=fields.map((field,i)=>grade(parseAnswer(mock.answers[`${index}-${i}`]??''),field));
    const correct=results.every(r=>r==='correct'||r==='alternate');
    return `<section class="exam-question">
      <h3>${index+1}. ${t?'Найди '+fields.map(f=>math(f.label)).join(' и '):item.short}</h3><p>${parts}</p>
      ${t?`<details class="hint"><summary>Схема колёс</summary><div class="exam-diagram">${diagram('pair',{dimensions:item.dimensions,focus:[],visible:Object.keys(item.given),values:item.given}).html}</div></details>`:`<p>${item.target}</p><div class="exam-diagram">${diagram(item.id,{labels:true}).html}</div>`}
      <div class="answer-inputs">${fields.map((field,i)=>`<label class="answer-field"><span>${math(field.label)}${field.unit?`, ${field.unit}`:''}</span><input type="text" autocomplete="off" spellcheck="false" data-exam="${index}-${i}" value="${esc(mock.answers[`${index}-${i}`]??'')}"${finished?' readonly':''}></label>`).join('')}</div>
      ${finished?`<p class="exam-feedback" data-result="${correct?'correct':'wrong'}">${correct?'Верно.':'Перепроверь.'} <a href="#${t?'tasks':'transmissions'}/${item.id}">Посмотреть решение ${smallArrow}</a></p>`:''}
    </section>`;
  };
  const itemCorrect=(item,index)=>{
    const targets=index<5?item.answers:item.fields.map(([,value])=>({value}));
    return targets.every((target,j)=>['correct','alternate'].includes(grade(parseAnswer(mock.answers[`${index}-${j}`]??''),target)));
  };
  return {
    html:`<article class="exam-layout"><div class="page-meta"><span>Подготовка на время</span></div><h1>Пробная контрольная</h1>
      <p class="lede">Пять задач на параметры и две схемы на передаточное отношение. Для каждой схемы сначала выполни оба способа на бумаге, затем введи итоговые числа.</p>
      ${!mock?`<div class="ready"><h2>90 минут</h2><p>Возьми 2–3 листа А4, ручку, карандаш, линейку, угольник и транспортир. На схемы оставь достаточно времени, чтобы начертить оба плана скоростей. Вариант собран для тренировки по опубликованному формату.</p><button class="button primary" data-start-exam type="button">Начать пробную КР</button></div>`:
      `<div class="exam-toolbar">${finished?`<strong>Верно ${items.filter(itemCorrect).length} из 7</strong><button class="button outline" type="button" data-start-exam>Новый вариант</button>`:'<strong id="exam-clock" aria-label="Осталось времени"></strong><button class="button primary" type="button" data-finish-exam>Завершить и проверить</button>'}</div>
      <h2>Часть 1. Параметры</h2><div class="exam-questions">${items.slice(0,5).map(question).join('')}</div>
      <h2>Часть 2. Схемы</h2><div class="exam-questions">${items.slice(5).map((item,i)=>question(item,i+5)).join('')}</div>
      ${finished?'<p class="note">Проверка оценивает ответы. Сверь ход аналитического решения и линии твоего чертежа по разборам.</p>':'<button class="button primary" type="button" data-finish-exam>Завершить и проверить</button>'}`}
    </article>`,
    mount:()=>{
      main.querySelector('[data-start-exam]')?.addEventListener('click',()=>{
        const cycles=['diameter','pitch','module','diameter','module'];
        const ids=[];
        for(const group of cycles) {
          const available=tasks.filter(task=>task.group===group&&task.answers.length===1&&!ids.includes(task.id));
          ids.push(available[Math.floor(Math.random()*available.length)].id);
        }
        state.mock={ids, startedAt:Date.now(), answers:{}, finishedAt:null};
        save();
        render(true);
      });
      if(!mock||finished) return;
      const finish=()=>{
        mock.finishedAt=Date.now();
        save();
        render(true);
      };
      const updateClock=()=>{
        const remaining=Math.max(0,Math.ceil((mock.startedAt+examDuration-Date.now())/1000));
        if(remaining===0) {queueMicrotask(finish);return;}
        main.querySelector('#exam-clock').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
      };
      updateClock();
      const timer=setInterval(updateClock,1000);
      cleanup.push(()=>clearInterval(timer));
      main.querySelectorAll('[data-finish-exam]').forEach(b=>b.addEventListener('click',finish));
      main.querySelectorAll('[data-exam]').forEach(input=>input.addEventListener('input',()=>{
        mock.answers[input.dataset.exam]=input.value;
        save();
      }));
    }
  };
}

function render(resetFocus=false) {
  const hash=location.hash.slice(1);
  if(hash==='main') {
    main.focus();
    return;
  }
  dispose();
  const [route,id]=hash.split('/');
  const pages={home,tasks:taskPage,learn:lessonPage,lab:labPage,transmissions:transmissionPage,course:coursePage,mock:mockPage};
  page=Object.hasOwn(pages,route)?route:'home';
  const view=pages[page](id);
  main.innerHTML=view.html;
  document.querySelectorAll('[data-nav]').forEach(link=>{
    if(link.dataset.nav===page||(['transmissions','course'].includes(page)&&link.dataset.nav==='tasks')) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const title=main.querySelector('h1')?.textContent;
  document.title=page==='home'?'Лаборатория зацепления':`${title} · Лаборатория зацепления`;
  updateProgress();
  view.mount();
  if(resetFocus) {
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
}

window.addEventListener('hashchange',()=>render(true));
render();
