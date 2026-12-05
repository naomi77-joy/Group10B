import './styles.css';
import { classes, experiments, getExperiment } from './data/experiments.js';

const root = document.querySelector('#app');
const STORAGE_KEY = 'virtual-biology-lab-progress-v1';
const defaults = { completed: {}, recent: [], scores: {} };

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return stored && typeof stored === 'object'
      ? { ...defaults, ...stored, completed: stored.completed || {}, recent: stored.recent || [], scores: stored.scores || {} }
      : structuredClone(defaults);
  } catch (error) {
    console.error('Could not read Biology Lab progress from local storage.', error);
    state.notice = 'Progress could not be loaded from this browser. You can still use the lab; saved progress may be unavailable.';
    return structuredClone(defaults);
  }
}

async function mountHeroPreview() {
  const container = document.querySelector('#hero-canvas');
  if (!container) return;
  try {
    const { BiologyLabScene } = await import('./lab/scene.js');
    if (!container.isConnected || state.page !== 'home') return;
    labScene = new BiologyLabScene(container, getExperiment('photosynthesis'), () => {}, (error) => {
      console.error('The home page 3D preview could not initialize.', error);
      container.innerHTML = '<div class="hero-preview-fallback"><span>◉</span><b>Explore a biology lab in 3D</b></div>';
    });
  } catch (error) {
    console.error('The home page 3D preview could not initialize.', error);
    container.innerHTML = '<div class="hero-preview-fallback"><span>◉</span><b>Explore a biology lab in 3D</b></div>';
  }
}

const state = {
  page: 'home',
  filterClass: 'all',
  search: '',
  activeId: null,
  progress: structuredClone(defaults),
  params: {},
  selectedPart: '',
  selectedLabObject: '',
  recorded: false,
  revealed: false,
  quizIndex: 0,
  selectedAnswer: null,
  answers: [],
  score: null,
  notice: '',
  noticeTimer: null,
};
state.progress = readProgress();

let labScene = null;

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const currentExperiment = () => getExperiment(state.activeId);
const completedCount = () => Object.keys(state.progress.completed).length;
const progressPercent = () => Math.round((completedCount() / experiments.length) * 100);

function notify(message) {
  state.notice = message;
  const toast = document.querySelector('.toast');
  if (toast) {
    toast.textContent = message;
    toast.hidden = false;
  }
  window.clearTimeout(state.noticeTimer);
  state.noticeTimer = window.setTimeout(() => {
    state.notice = '';
    const currentToast = document.querySelector('.toast');
    if (currentToast) currentToast.hidden = true;
  }, 4800);
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    return true;
  } catch (error) {
    console.error('Could not save Biology Lab progress to local storage.', error);
    notify('Progress could not be saved in this browser. Check its storage settings and try again.');
    return false;
  }
}

function stopScene() {
  labScene?.dispose();
  labScene = null;
}

function go(page) {
  stopScene();
  state.page = page;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function classCards() {
  return classes.map((item) => {
    const count = experiments.filter((experiment) => experiment.grade === item.grade).length;
    const done = experiments.filter((experiment) => experiment.grade === item.grade && state.progress.completed[experiment.id]).length;
    return `<button class="class-card ${item.color}" data-action="select-class" data-grade="${item.grade}">
      <span class="class-card-top"><span class="class-icon">${item.grade === 8 ? '◌' : item.grade === 9 ? '⌬' : '✳'}</span><span class="card-arrow">↗</span></span>
      <span class="class-name">${item.title}</span><span class="class-description">${item.subtitle}</span>
      <span class="class-card-foot"><span>${count} experiments</span><span>${done}/${count} done</span></span>
    </button>`;
  }).join('');
}

function experimentCards(items) {
  if (!items.length) return '<div class="empty-state"><span>⌕</span><h3>No experiments found</h3><p>Try a different search or class filter.</p></div>';
  return items.map((item, index) => {
    const completed = Boolean(state.progress.completed[item.id]);
    return `<article class="experiment-card">
      <button class="experiment-card-open" data-action="open-experiment" data-id="${item.id}" aria-label="View ${escapeHTML(item.title)}">
        <span class="experiment-art art-${item.kind}"><span class="art-orbit orbit-one"></span><span class="art-orbit orbit-two"></span><span class="art-symbol">${['◉','❋','⌁','✺','⌬','◌'][index % 6]}</span><span class="art-number">${String(item.grade).padStart(2, '0')}</span></span>
        <span class="experiment-card-content"><span class="experiment-card-meta">CLASS ${item.grade} <i></i> ${escapeHTML(item.topic)}</span><strong>${escapeHTML(item.title)}</strong><span class="experiment-card-sub">${escapeHTML(item.objective)}</span></span>
      </button>
      <div class="experiment-card-footer"><span class="duration"><span>◷</span> 8–12 min</span>${completed ? '<span class="done-chip">✓ Completed</span>' : `<button class="text-link" data-action="open-experiment" data-id="${item.id}">Explore <span>↗</span></button>`}</div>
    </article>`;
  }).join('');
}

function header() {
  return `<header class="site-header">
    <a class="brand" href="#home" data-action="home" aria-label="Virtual Biology Laboratory home">
      <span class="brand-mark"><span></span><span></span><span></span></span>
      <span><strong>fieldnotes</strong><small>VIRTUAL BIOLOGY LAB</small></span>
    </a>
    <nav class="main-nav" aria-label="Main navigation">
      <button class="${state.page === 'home' ? 'nav-active' : ''}" data-action="home">Home</button>
      <button class="${['library', 'detail', 'lab', 'quiz', 'results'].includes(state.page) ? 'nav-active' : ''}" data-action="library">Experiments</button>
      <button class="${state.page === 'dashboard' ? 'nav-active' : ''}" data-action="dashboard">My progress</button>
      <button class="${state.page === 'about' ? 'nav-active' : ''}" data-action="about">About</button>
    </nav>
    <button class="header-cta" data-action="library">Explore the lab <span>↗</span></button>
    <button class="mobile-menu" data-action="toggle-menu" aria-label="Toggle navigation">☰</button>
  </header>`;
}

function footer() {
  return `<footer class="site-footer"><a class="brand footer-brand" href="#home" data-action="home"><span class="brand-mark"><span></span><span></span><span></span></span><span><strong>fieldnotes</strong><small>VIRTUAL BIOLOGY LAB</small></span></a><p>Curiosity grows here. A free learning space for Classes 8–10.</p><div><button data-action="about">About this project</button><span>Made for curious minds&nbsp; · &nbsp;© 2026</span></div></footer>`;
}

function shell(content) {
  root.innerHTML = `${header()}<main>${content}</main>${footer()}<div class="toast" role="status" aria-live="polite" ${state.notice ? '' : 'hidden'}>${escapeHTML(state.notice)}</div>`;
  bindEvents();
}

function homePage() {
  const done = completedCount();
  return `<section class="hero">
    <div class="hero-copy">
      <div class="eyebrow"><span class="eyebrow-dot"></span> A FREE VIRTUAL SCIENCE LAB</div>
      <h1>Biology is better<br />when you <em>do it.</em></h1>
      <p class="hero-lede">A hands-on lab for curious minds. Explore living systems, run experiments and discover the science all around you.</p>
      <div class="hero-actions"><button class="button button-dark" data-action="library">Start exploring <span>↗</span></button><button class="button button-quiet" data-action="select-class" data-grade="8"><span class="play-icon">▶</span> Start a Class 8 experiment</button></div>
      <div class="hero-proof"><span class="proof-avatars"><i>✿</i><i>⌬</i><i>◌</i></span><span>22 experiments · No equipment needed</span></div>
    </div>
    <div class="hero-visual" aria-label="Interactive procedural 3D biology laboratory">
      <div class="hero-3d" id="hero-canvas"></div>
      <div class="hero-visual-label"><span class="live-dot"></span> YOUR LAB IS READY</div>
      <div class="hero-note">Look closer.<br /><strong>Life is full of detail.</strong><span>✳</span></div>
      <div class="hero-caption">DRAG TO EXPLORE &nbsp;·&nbsp; OBSERVE · DISCOVER</div>
    </div>
    <div class="hero-bottom"><span>LEARNING BY DOING</span><span>SCROLL TO EXPLORE <b>↓</b></span></div>
  </section>
  <section class="section class-section" id="classes"><div class="section-heading"><div><div class="eyebrow">YOUR JOURNEY STARTS HERE</div><h2>Pick your <em>class.</em></h2></div><p>Three years of discovery. Start where you are<br class="desktop-only" /> and learn at your own pace.</p></div><div class="class-grid">${classCards()}</div></section>
  <section class="section feature-section"><div class="section-heading"><div><div class="eyebrow">SCIENCE, WITHOUT THE BARRIERS</div><h2>Big ideas. <em>Hands-on.</em></h2></div><p>Made for every learner, wherever<br class="desktop-only" /> you are.</p></div><div class="feature-grid">
    <article><span class="feature-icon icon-green">◉</span><h3>Explore in 3D</h3><p>Rotate, zoom and investigate living things from every angle.</p></article>
    <article><span class="feature-icon icon-blue">⌁</span><h3>Learn by doing</h3><p>Try changing conditions and see how living systems respond.</p></article>
    <article><span class="feature-icon icon-orange">✳</span><h3>Keep your progress</h3><p>Your experiments and quiz scores stay saved on this device.</p></article>
    <article><span class="feature-icon icon-purple">♡</span><h3>Made for everyone</h3><p>Short steps and friendly language make science feel within reach.</p></article>
  </div></section>
  <section class="how-section"><div class="how-illustration"><div class="how-plant">✿</div><div class="how-path"></div><div class="how-badge">CURIOUS<br />BY NATURE</div></div><div class="how-copy"><div class="eyebrow">A SIMPLE WAY TO LEARN</div><h2>From question<br />to <em>discovery.</em></h2><p>Real science starts with a question. Our guided experiments make it easy to investigate, observe and understand.</p><ol><li><b>01</b><span><strong>Choose an experiment</strong><small>Pick a topic from your class.</small></span></li><li><b>02</b><span><strong>Enter the virtual lab</strong><small>Explore 3D models and try the controls.</small></span></li><li><b>03</b><span><strong>Record what you learn</strong><small>See your results, take a quiz and save progress.</small></span></li></ol><button class="button button-dark" data-action="library">Find an experiment <span>↗</span></button></div></section>
  <section class="progress-banner"><span class="banner-star">✳</span><div><strong>${done ? `You’ve completed ${done} experiment${done === 1 ? '' : 's'} so far.` : 'Every great scientist starts with a question.'}</strong><p>${done ? 'Keep exploring and build your Biology learning streak.' : 'What will you discover today?'}</p></div><button data-action="dashboard">See your progress <span>↗</span></button></section>`;
}

function libraryPage() {
  const visible = experiments.filter((item) => (state.filterClass === 'all' || item.grade === Number(state.filterClass))
    && `${item.title} ${item.topic} ${item.objective}`.toLowerCase().includes(state.search.toLowerCase()));
  return `<section class="page-intro"><div class="eyebrow">THE EXPERIMENT LIBRARY</div><div class="page-title-row"><div><h1>Choose what to <em>explore.</em></h1><p>Every experiment is a little question waiting to be answered.</p></div><div class="library-count"><strong>22</strong><span>guided experiments</span></div></div></section>
    <section class="library-content"><div class="filter-row"><div class="filter-tabs" role="group" aria-label="Filter by class"><button class="${state.filterClass === 'all' ? 'filter-active' : ''}" data-action="filter-class" data-grade="all">All classes <small>22</small></button>${classes.map((item) => `<button class="${state.filterClass === String(item.grade) ? 'filter-active' : ''}" data-action="filter-class" data-grade="${item.grade}">Class ${item.grade}<small>${experiments.filter((experiment) => experiment.grade === item.grade).length}</small></button>`).join('')}</div><label class="search-box"><span>⌕</span><input type="search" value="${escapeHTML(state.search)}" placeholder="Search experiments..." aria-label="Search experiments" data-input="search" /><kbd>⌘ K</kbd></label></div>
    <div class="result-caption"><span>${visible.length} EXPERIMENT${visible.length === 1 ? '' : 'S'}${state.filterClass !== 'all' ? ` · CLASS ${state.filterClass}` : ''}</span><span>SELECT A CARD TO VIEW THE GUIDE ↗</span></div><div class="experiment-grid">${experimentCards(visible)}</div></section>`;
}

function detailPage(experiment) {
  const completed = state.progress.completed[experiment.id];
  return `<section class="detail-page"><button class="back-link" data-action="library">← &nbsp; All experiments</button>
    <div class="detail-layout"><article class="detail-main"><div class="eyebrow">CLASS ${experiment.grade} &nbsp;·&nbsp; ${escapeHTML(experiment.topic.toUpperCase())}</div><h1>${escapeHTML(experiment.title)}</h1><p class="detail-objective">${escapeHTML(experiment.objective)}</p>
      ${completed ? `<div class="completed-note">✓ &nbsp;You completed this experiment${state.progress.scores[experiment.id] !== undefined ? ` with a quiz score of ${state.progress.scores[experiment.id]}/3` : ''}.</div>` : ''}
      <section class="guide-block"><span class="guide-index">01</span><div><h2>What you’ll find out</h2><p>${escapeHTML(experiment.objective)}</p></div></section>
      <section class="guide-block"><span class="guide-index">02</span><div><h2>The science behind it</h2><p>${escapeHTML(experiment.theory)}</p></div></section>
      <section class="guide-block"><span class="guide-index">03</span><div><h2>What you’ll need</h2><p>${escapeHTML(experiment.materials)}</p></div></section>
      <section class="guide-block procedure-block"><span class="guide-index">04</span><div><h2>Your steps</h2><ol>${experiment.steps.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol></div></section>
      <div class="detail-action"><button class="button button-dark" data-action="start-experiment" data-id="${experiment.id}">${completed ? 'Try the experiment again' : 'Enter the virtual lab'} <span>↗</span></button><span>About 8–12 minutes · No special equipment</span></div>
    </article><aside class="detail-aside"><div class="detail-art art-${experiment.kind}"><span class="detail-art-orbit"></span><span class="detail-art-symbol">${experiment.kind === 'flower' ? '✿' : experiment.kind === 'heart' ? '♡' : experiment.kind === 'cell' ? '◉' : experiment.kind === 'genetics' ? '⌬' : '✳'}</span><span class="art-number">${String(experiment.grade).padStart(2, '0')}</span></div><div class="aside-card"><div class="aside-card-title"><span>YOUR LAB GUIDE</span><span>↘</span></div><p>Follow each step, make observations, then see what your results tell you.</p><div class="aside-meta"><span>◷ &nbsp;8–12 min</span><span>⌬ &nbsp;3-question quiz</span></div></div><div class="aside-tip"><span>✳</span><p><strong>A scientist’s tip</strong>Make one change at a time to see how it affects your result.</p></div></aside></div>
  </section>`;
}

function controlPanelMarkup(experiment) {
  const p = state.params;
  const range = (label, key, min, max, value, unit = '') => `<label class="range-control"><span>${label}<b>${value}${unit}</b></span><input type="range" min="${min}" max="${max}" value="${value}" data-param="${key}" aria-label="${label}" /></label>`;
  const button = (action, text, active = false) => `<button class="control-button ${active ? 'control-active' : ''}" data-action="${action}">${text}</button>`;

  switch (experiment.kind) {
    case 'cell':
      return `<p class="control-intro">Select any part of the 3D cell to explore its job.</p><div class="organelles">${['Cell wall', 'Cell membrane', 'Nucleus', 'Cytoplasm', 'Central vacuole', 'Chloroplast'].map((name) => `<button data-action="select-organelle" data-name="${name}" class="${state.selectedLabObject === name ? 'organ-active' : ''}"><i></i>${name}<span>↗</span></button>`).join('')}</div><p class="control-note">Drag to rotate · Scroll to zoom · Click objects for details</p>`;
    case 'stomata':
      return `<p class="control-intro">See how guard cells change the size of the pore.</p><div class="toggle-row"><span>Stomatal pore</span>${button('toggle-stomata', p.open ? 'Open' : 'Closed', p.open)}</div><div class="meter"><div><span>Gas exchange</span><b>${p.open ? 'Higher' : 'Lower'}</b></div><span class="meter-track"><i style="width:${p.open ? '82%' : '18%'}"></i></span></div><div class="meter"><div><span>Water loss</span><b>${p.open ? 'Higher' : 'Lower'}</b></div><span class="meter-track meter-blue"><i style="width:${p.open ? '74%' : '15%'}"></i></span></div><p class="control-note">Guard cells regulate the pore to balance gas exchange and water loss.</p>`;
    case 'germination':
      return `<p class="control-intro">Give the seed water, then watch it begin to grow.</p>${range('Water supply', 'water', 0, 100, p.water, '%')}<div class="stage-readout"><span>GROWTH STAGE</span><b>${['Dry seed', 'Seed coat splits', 'Root emerges', 'First shoot'][p.stage] || 'Dry seed'}</b></div>${button('advance-germination', p.water < 20 ? 'Add water to continue' : 'Advance one day  →', p.water >= 20)}<p class="control-note">${p.water < 20 ? 'Too little water: the seed remains dormant.' : 'Suitable water is available. Continue the day-by-day model.'}</p>`;
    case 'photosynthesis':
      return `<p class="control-intro">Change a plant’s growing conditions and observe oxygen production.</p>${range('Light exposure', 'light', 0, 100, p.light, '%')}<div class="toggle-row"><span>Water available</span>${button('toggle-water', p.water ? 'Yes' : 'No', p.water)}</div><div class="toggle-row"><span>Carbon dioxide available</span>${button('toggle-co2', p.co2 ? 'Yes' : 'No', p.co2)}</div><div class="output-note"><span>◌</span><span><b>${p.light && p.water && p.co2 ? `${Math.max(1, Math.round(p.light / 12))} oxygen bubbles` : 'Fewer oxygen bubbles'}</b><small>Modelled photosynthesis output</small></span></div>`;
    case 'onion':
    case 'cheek':
    case 'tissues':
      return `<p class="control-intro">Prepare a slide, place it on the stage and zoom in.</p><div class="slide-state"><span>SLIDE STATUS</span><b>${p.slide ? '✓ On microscope stage' : 'Not placed'}</b></div>${button('place-slide', p.slide ? 'Remove slide' : 'Place slide on stage', p.slide)}${range('Microscope magnification', 'zoom', 1, 4, p.zoom, '×')}<div class="identify-list"><b>Structures to identify</b>${(experiment.kind === 'onion' ? ['Cell wall', 'Nucleus', 'Cytoplasm'] : experiment.kind === 'cheek' ? ['Cell membrane', 'Nucleus', 'Cytoplasm'] : ['Xylem', 'Phloem', 'Epidermis']).map((part) => `<button data-action="identify" data-name="${part}" class="${(p.identified || []).includes(part) ? 'identified' : ''}">${(p.identified || []).includes(part) ? '✓' : '○'} &nbsp;${part}</button>`).join('')}</div>`;
    case 'osmosis':
      return `<p class="control-intro">Change the solution around the potato cells.</p><div class="toggle-row"><span>Solution</span><div class="segmented"><button data-action="set-salt" data-salt="0" class="${!p.salt ? 'selected' : ''}">Water</button><button data-action="set-salt" data-salt="1" class="${p.salt ? 'selected' : ''}">Salt</button></div></div><div class="meter"><div><span>External concentration</span><b>${p.salt ? 'More concentrated' : 'More dilute'}</b></div><span class="meter-track"><i style="width:${p.salt ? '78%' : '28%'}"></i></span></div><div class="output-note"><span>⇄</span><span><b>${p.salt ? 'Water moves out of the potato cells' : 'Water moves into the potato cells'}</b><small>Net water movement by osmosis</small></span></div>`;
    case 'respiration':
      return `<p class="control-intro">Move the diaphragm to breathe in and out.</p>${range('Breath size', 'breathing', 20, 100, p.breathing, '%')}<div class="breathing-state"><span class="${p.inhale ? 'breathing-active' : ''}">INHALE</span><i>↔</i><span class="${!p.inhale ? 'breathing-active' : ''}">EXHALE</span></div>${button('breathe', p.inhale ? 'Breathe out  ↓' : 'Breathe in  ↑', p.inhale)}<p class="control-note">The diaphragm moves down during inhalation and up during exhalation.</p>`;
    case 'heart':
      return `<p class="control-intro">Explore the chambers and follow the blood pathway.</p><div class="chamber-grid">${['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'].map((name) => `<button data-action="select-chamber" data-name="${name}" class="${state.selectedLabObject === name ? 'chamber-active' : ''}">${name}</button>`).join('')}</div><div class="output-note"><span>♥</span><span><b>${p.pulse ? 'Blood is moving through the chambers' : 'Heart is ready'}</b><small>Blue: toward lungs · Red: toward body</small></span></div>${button('pulse-heart', p.pulse ? 'Pause the flow' : 'Start blood flow', p.pulse)}`;
    case 'flower':
      return `<p class="control-intro">Select a flower part to find its function.</p><div class="organelles">${[['sepal','Sepals'],['petal','Petals'],['stamen','Stamens'],['pistil','Pistil']].map(([key, name]) => `<button data-action="flower-part" data-name="${key}" class="${p.selectedPart === key ? 'organ-active' : ''}"><i></i>${name}<span>${p.selectedPart === key ? '✓' : '↗'}</span></button>`).join('')}</div><p class="control-note">${p.selectedPart ? ({
        sepal: 'Sepals protect the developing flower bud.',
        petal: 'Petals can attract pollinators with colour and scent.',
        stamen: 'Stamens produce pollen grains.',
        pistil: 'The pistil contains the ovary and ovules.',
      }[p.selectedPart]) : 'Parts: sepals, petals, stamens and pistil.'}</p>`;
    case 'genetics':
      return `<p class="control-intro">Choose each parent’s genotype, then compare possible offspring.</p><div class="genotype-control"><span>Parent A</span><div class="segmented">${[['TT','Tall (TT)'],['Tt','Tall (Tt)'],['tt','Short (tt)']].map(([value,label]) => `<button data-action="trait" data-parent="a" data-trait="${value}" class="${p.genotypeA === value ? 'selected' : ''}">${label}</button>`).join('')}</div></div><div class="genotype-control"><span>Parent B</span><div class="segmented">${[['TT','Tall (TT)'],['Tt','Tall (Tt)'],['tt','Short (tt)']].map(([value,label]) => `<button data-action="trait" data-parent="b" data-trait="${value}" class="${p.genotypeB === value ? 'selected' : ''}">${label}</button>`).join('')}</div></div>${button('run-cross', 'Run the cross  →', true)}${p.cross ? `<div class="punnett"><b>OFFSPRING COMBINATIONS</b>${p.cross.map((entry) => `<span>${entry}</span>`).join('')}</div><div class="ratio-readout"><b>Phenotype ratio</b><span>${p.cross.filter((genotype) => genotype.includes('T')).length} tall : ${p.cross.filter((genotype) => !genotype.includes('T')).length} short</span></div>` : '<p class="control-note">T is dominant to t in this simplified model.</p>'}`;
    case 'food-chain':
      return `<p class="control-intro">Select organisms in order to build a food chain.</p><div class="chain-builder">${[['grass','Producer · grass'],['rabbit','Primary consumer · rabbit'],['fox','Secondary consumer · fox']].map(([key, name]) => `<button data-action="chain-organism" data-organism="${key}" class="${(p.chain || []).includes(key) ? 'chain-selected' : ''}"><i>${(p.chain || []).includes(key) ? '✓' : '+'}</i>${name}</button>`).join('')}</div><div class="output-note"><span>↗</span><span><b>${p.chain?.length === 3 ? 'Food chain complete!' : `${p.chain?.length || 0} of 3 organisms selected`}</b><small>Energy flows from food to consumer.</small></span></div>`;
    case 'yeast':
      return `<p class="control-intro">Provide sugar to yeast and observe gas production.</p>${range('Sugar supply', 'sugar', 0, 100, p.sugar, '%')}${range('Warmth', 'warmth', 0, 100, p.warmth, '%')}<div class="meter"><div><span>Gas produced</span><b>${Math.round((p.sugar * p.warmth) / 100)}%</b></div><span class="meter-track"><i style="width:${Math.round((p.sugar * p.warmth) / 100)}%"></i></span></div><p class="control-note">Yeast respires more actively with available sugar and suitable warmth.</p>`;
    case 'starch':
      return `<p class="control-intro">Choose a food sample and apply iodine solution.</p><div class="segmented sample-tabs">${['Potato','Bread','Apple'].map((name) => `<button data-action="sample" data-sample="${name}" class="${p.sample === name ? 'selected' : ''}">${name}</button>`).join('')}</div>${button('apply-iodine', p.iodine ? (p.sample === 'Apple' ? 'Orange-brown · no starch detected' : 'Blue-black · starch detected') : 'Add iodine solution', p.iodine)}<p class="control-note">Use a control sample to compare the colour change.</p>`;
    case 'teeth':
      return `<p class="control-intro">Select a tooth and explore how its shape helps with chewing.</p><div class="organelles">${[['Incisor','Cut food'],['Canine','Tear food'],['Molar','Grind food']].map(([name, job]) => `<button data-action="tooth" data-name="${name}" class="${state.selectedLabObject === name ? 'organ-active' : ''}"><i></i>${name}<span>${job}</span></button>`).join('')}</div>`;
    case 'skeleton':
      return `<p class="control-intro">Select a bone group to discover what it protects or supports.</p><div class="organelles">${[['Skull','Protects the brain'],['Rib cage','Protects chest organs'],['Spine','Supports the body'],['Femur','Helps the leg move']].map(([name, job]) => `<button data-action="select-bone" data-name="${name}" class="${state.selectedLabObject === name ? 'organ-active' : ''}"><i></i>${name}<span>${job}</span></button>`).join('')}</div>`;
    case 'classification':
      return `<p class="control-intro">Choose a specimen and use its features to classify it.</p><div class="organelles">${[['Plant','Makes its own food'],['Fungus','Absorbs nutrients'],['Microbe','Microscopic organism']].map(([name, clue]) => `<button data-action="classify" data-name="${name}" class="${state.selectedLabObject === name ? 'organ-active' : ''}"><i></i>${name}<span>${clue}</span></button>`).join('')}</div>`;
    case 'reflex':
      return `<p class="control-intro">Start a gentle stimulus and trace the signal through the reflex arc.</p><div class="chain-builder">${['Receptor','Sensory neuron','Spinal cord','Motor neuron','Effector'].map((name, index) => `<span class="reflex-node ${p.signalStage >= index ? 'signal-active' : ''}">${name}</span>`).join('<i>→</i>')}</div>${button('reflex-step', p.signalStage >= 4 ? 'Reflex completed ✓' : p.signalStage < 0 ? 'Begin reflex test' : 'Trace next step  →', p.signalStage >= 0)}<p class="control-note">The response is rapid and automatic. No painful stimuli are used in this model.</p>`;
    case 'light-test':
      return `<p class="control-intro">Control light and compare the iodine test on a covered leaf.</p>${range('Light exposure', 'light', 0, 100, p.light, '%')}${button('run-leaf-test', p.tested ? 'Test complete · compare leaf regions' : 'Apply iodine to leaf', p.tested)}<div class="output-note"><span>◉</span><span><b>${p.tested ? (p.light ? 'Exposed region: blue-black · covered: brown' : 'Little starch formed without light') : 'Compare exposed and covered areas'}</b><small>Evidence of starch production</small></span></div>`;
    case 'carbon':
      return `<p class="control-intro">Change whether carbon dioxide is available to the leaf.</p><div class="toggle-row"><span>Carbon dioxide</span>${button('toggle-co2', p.co2 ? 'Available' : 'Removed', p.co2)}</div>${range('Light exposure', 'light', 0, 100, p.light, '%')}${button('run-leaf-test', p.tested ? 'Test complete · compare samples' : 'Run starch test', p.tested)}<div class="output-note"><span>◉</span><span><b>${p.tested ? (p.co2 ? 'Starch detected in the leaf' : 'Little starch formed without CO₂') : 'Compare the leaf samples'}</b><small>Iodine-test model result</small></span></div>`;
    case 'reproduction':
      return `<p class="control-intro">Select an organ label to explore its general role.</p><div class="organelles">${[['Ovaries','Produce ova and hormones'],['Uterus','Supports development during pregnancy'],['Testes','Produce sperm and hormones'],['Vas deferens','Transports sperm']].map(([name, job]) => `<button data-action="select-organ" data-name="${name}" class="${state.selectedLabObject === name ? 'organ-active' : ''}"><i></i>${name}<span>${job}</span></button>`).join('')}</div><p class="control-note">This age-appropriate anatomy model focuses on scientific structure and function.</p>`;
    default:
      return `<p class="control-intro">Explore the 3D model and select a structure to learn more.</p><div class="organelles">${experiment.steps.map((step, index) => `<button data-action="generic-step" data-step="${index}"><i>${index + 1}</i>${escapeHTML(step)}<span>↗</span></button>`).join('')}</div>`;
  }
}

function labPage(experiment) {
  const steps = ['Review the guide', 'Try the model', 'Record an observation', 'Check your result'];
  return `<section class="lab-page"><div class="lab-topbar"><button class="back-link" data-action="open-experiment" data-id="${experiment.id}">← &nbsp; Experiment guide</button><div class="lab-top-title"><span>CLASS ${experiment.grade}</span><b>${escapeHTML(experiment.title)}</b></div><button class="reset-button" data-action="reset-lab">↺ &nbsp; Reset</button></div>
    <div class="lab-workspace"><div class="lab-view-column"><div class="lab-scene-frame"><div class="scene-loading" id="scene-loading"><span class="loader"></span><b>Setting up your lab...</b><small>Preparing the 3D workspace</small></div><div class="lab-canvas" id="lab-canvas"></div><div class="scene-label"><span class="live-dot"></span> 3D VIRTUAL LAB <span>·</span> DRAG TO ORBIT</div><div class="scene-help">↻ Rotate &nbsp; · &nbsp; Scroll to zoom &nbsp; · &nbsp; Drag equipment to move</div><div class="scene-selection" id="scene-selection" hidden></div></div>
      <div class="lab-observation ${state.recorded ? 'observation-visible' : ''}"><div><span class="observation-icon">◉</span><span><b>${state.recorded ? 'Observation recorded' : 'Ready when you are'}</b><small>${state.recorded ? escapeHTML(experiment.observation) : 'Try a control, then record what you observe.'}</small></span></div><button data-action="${state.recorded ? 'show-results' : 'record-observation'}">${state.recorded ? (state.revealed ? 'Result shown ✓' : 'See the result →') : 'Record observation →'}</button></div>
      ${state.revealed ? `<div class="result-panel"><div><span>RESULT</span><p>${escapeHTML(experiment.result)}</p></div><div><span>CONCLUSION</span><p>${escapeHTML(experiment.conclusion)}</p></div><button class="button button-dark" data-action="start-quiz">Take the 3-question quiz <span>↗</span></button></div>` : ''}
      </div>
      <aside class="lab-sidebar"><div class="sidebar-heading"><div><span class="eyebrow">EXPERIMENT CONTROLS</span><h2>Try it yourself.</h2></div><span class="control-live"><i></i> LIVE</span></div><div class="lab-control-content">${controlPanelMarkup(experiment)}</div><div class="workflow-card"><span class="eyebrow">YOUR PROGRESS</span><div class="workflow-steps">${steps.map((step, index) => {
        const done = index === 0 || (state.recorded && index <= 2) || (state.revealed && index === 3);
        const current = !done && index === (state.recorded ? 3 : 1);
        return `<div class="workflow-step ${done ? 'workflow-done' : ''} ${current ? 'workflow-current' : ''}"><i>${done ? '✓' : index + 1}</i><span>${step}</span></div>`;
      }).join('')}</div></div><button class="sidebar-guide" data-action="open-experiment" data-id="${experiment.id}"><span>Need a reminder?</span><b>Read the experiment guide ↗</b></button></aside></div></section>`;
}

function dashboardPage() {
  const recent = state.progress.recent.map((id) => getExperiment(id)).filter(Boolean);
  const average = Object.values(state.progress.scores).length
    ? Math.round(Object.values(state.progress.scores).reduce((sum, score) => sum + score, 0) / Object.values(state.progress.scores).length)
    : 0;
  return `<section class="page-intro dashboard-intro"><div class="eyebrow">YOUR LEARNING JOURNEY</div><h1>A little progress,<br /><em>every day.</em></h1><p>Every experiment helps you understand the world around you.</p></section>
    <section class="dashboard-content"><div class="stats-grid"><article class="stat-card stat-highlight"><span>YOUR PROGRESS</span><strong>${completedCount()}<small> / ${experiments.length}</small></strong><div class="stat-track"><i style="width:${progressPercent()}%"></i></div><p>experiments completed</p></article><article class="stat-card"><span>QUIZ AVERAGE</span><strong>${average}<small> / 3</small></strong><p>across ${Object.keys(state.progress.scores).length} quiz${Object.keys(state.progress.scores).length === 1 ? '' : 'zes'}</p></article><article class="stat-card"><span>EXPERIMENTS TO TRY</span><strong>${experiments.length - completedCount()}</strong><p>discoveries are waiting</p></article></div>
    <div class="dashboard-columns"><section class="dashboard-panel"><div class="panel-heading"><div><div class="eyebrow">KEEP EXPLORING</div><h2>By your class</h2></div><button class="text-link" data-action="library">All experiments ↗</button></div>${classes.map((item) => {
      const count = experiments.filter((experiment) => experiment.grade === item.grade).length;
      const done = experiments.filter((experiment) => experiment.grade === item.grade && state.progress.completed[experiment.id]).length;
      return `<button class="class-progress-row" data-action="select-class" data-grade="${item.grade}"><span class="class-mini class-${item.grade}">${item.grade}</span><span class="class-row-info"><strong>Class ${item.grade}</strong><small>${done} of ${count} experiments</small><span class="progress-track"><i style="width:${Math.round((done / count) * 100)}%"></i></span></span><span class="row-arrow">↗</span></button>`;
    }).join('')}</section><section class="dashboard-panel recent-panel"><div class="panel-heading"><div><div class="eyebrow">YOUR NOTEBOOK</div><h2>Recently explored</h2></div></div>${recent.length ? recent.slice(0, 5).map((experiment) => `<button class="recent-row" data-action="open-experiment" data-id="${experiment.id}"><span class="recent-symbol art-${experiment.kind}">✳</span><span><b>${escapeHTML(experiment.title)}</b><small>Class ${experiment.grade} · ${state.progress.completed[experiment.id] ? 'Completed' : 'In your notebook'}</small></span><i>↗</i></button>`).join('') : '<div class="recent-empty"><span>◌</span><p>Your notebook is ready for its first discovery.</p><button class="text-link" data-action="library">Choose an experiment ↗</button></div>'}</section></div></section>`;
}

function aboutPage() {
  return `<section class="about-page"><div class="eyebrow">WHY FIELDNOTES EXISTS</div><h1>Every student deserves<br />a place to <em>experiment.</em></h1><p class="about-lede">Fieldnotes is a free virtual biology laboratory for Classes 8, 9 and 10. It helps students explore the living world through guided experiments—even when a physical lab is out of reach.</p><div class="about-values"><article><span>01</span><h2>Learn by doing</h2><p>Students change variables, observe models and connect evidence to scientific ideas.</p></article><article><span>02</span><h2>Designed for access</h2><p>Short instructions, lightweight procedural 3D and on-device progress support everyday school computers.</p></article><article><span>03</span><h2>Science for everyone</h2><p>No paid APIs, subscriptions or special equipment are required. The learning journey is free to explore.</p></article></div><div class="about-note"><span>✳</span><p>3D models on this site are simplified learning models. They are designed to explain concepts, not replace supervised laboratory safety or represent every biological detail.</p></div><button class="button button-dark" data-action="library">Explore the experiments <span>↗</span></button></section>`;
}

function quizPage(experiment) {
  const question = experiment.quiz[state.quizIndex];
  return `<section class="quiz-page"><button class="back-link" data-action="return-lab">← &nbsp; Back to your experiment</button><div class="quiz-card"><div class="quiz-heading"><span class="eyebrow">QUICK CHECK · CLASS ${experiment.grade}</span><h1>What did you <em>discover?</em></h1><p>${escapeHTML(experiment.title)}</p></div><div class="quiz-progress"><div><span>QUESTION ${state.quizIndex + 1} OF ${experiment.quiz.length}</span><b>${Math.round((state.quizIndex / experiment.quiz.length) * 100)}%</b></div><span class="progress-track"><i style="width:${Math.round((state.quizIndex / experiment.quiz.length) * 100)}%"></i></span></div><h2 class="quiz-question">${escapeHTML(question.question)}</h2><div class="quiz-options">${question.options.map((option, index) => `<button class="quiz-option ${state.selectedAnswer === index ? 'quiz-selected' : ''}" data-action="answer" data-answer="${index}"><span class="option-letter">${String.fromCharCode(65 + index)}</span>${escapeHTML(option)}<span class="option-check">${state.selectedAnswer === index ? '✓' : ''}</span></button>`).join('')}</div><div class="quiz-footer"><span>Your answer is saved only on this device.</span><button class="button button-dark" data-action="next-question" ${state.selectedAnswer === null ? 'disabled' : ''}>${state.quizIndex === experiment.quiz.length - 1 ? 'See my results' : 'Next question'} <span>→</span></button></div></div><div class="quiz-aside">✳ &nbsp; A good scientist learns from every answer.</div></section>`;
}

function resultsPage(experiment) {
  const score = state.score ?? 0;
  return `<section class="results-page"><div class="result-confetti">✳</div><div class="eyebrow">EXPERIMENT COMPLETE</div><h1>Nice work, <em>scientist.</em></h1><p>You finished ${escapeHTML(experiment.title)}. Every observation is a step toward understanding.</p><div class="score-card"><span>YOUR QUIZ SCORE</span><strong>${score}<small> / ${experiment.quiz.length}</small></strong><div class="score-track"><i style="width:${Math.round((score / experiment.quiz.length) * 100)}%"></i></div><small>${score === 3 ? 'Excellent observations!' : score >= 2 ? 'Good work — keep exploring!' : 'Try again to strengthen what you learned.'}</small></div><section class="answer-review"><h2>Review your answers</h2>${experiment.quiz.map((question, index) => {
    const correct = state.answers[index] === question.answer;
    return `<article class="${correct ? 'answer-correct' : 'answer-incorrect'}"><span>${correct ? '✓' : '×'}</span><div><b>${escapeHTML(question.question)}</b><small>${correct ? 'Correct' : `Your answer: ${escapeHTML(question.options[state.answers[index]] || 'Not answered')}`}</small>${correct ? '' : `<small>Correct answer: ${escapeHTML(question.options[question.answer])}</small>`}</div></article>`;
  }).join('')}</section><div class="results-actions"><button class="button button-dark" data-action="library">Choose another experiment <span>↗</span></button><button class="button button-quiet" data-action="retry-quiz">Retry quiz</button><button class="button button-quiet" data-action="dashboard">View my progress</button></div></section>`;
}

function render() {
  if (state.page !== 'lab') stopScene();
  if (state.page === 'home') {
    shell(homePage());
    window.setTimeout(mountHeroPreview, 30);
  }
  else if (state.page === 'library') shell(libraryPage());
  else if (state.page === 'detail') {
    const experiment = currentExperiment();
    shell(experiment ? detailPage(experiment) : libraryPage());
    if (!experiment) state.page = 'library';
  } else if (state.page === 'lab') {
    const experiment = currentExperiment();
    if (!experiment) { state.page = 'library'; shell(libraryPage()); return; }
    shell(labPage(experiment));
    window.setTimeout(() => mountScene(experiment), 30);
  } else if (state.page === 'dashboard') shell(dashboardPage());
  else if (state.page === 'about') shell(aboutPage());
  else if (state.page === 'quiz') {
    const experiment = currentExperiment();
    shell(experiment ? quizPage(experiment) : libraryPage());
  } else if (state.page === 'results') {
    const experiment = currentExperiment();
    shell(experiment ? resultsPage(experiment) : libraryPage());
  }
}

async function mountScene(experiment) {
  const container = document.querySelector('#lab-canvas');
  const loading = document.querySelector('#scene-loading');
  if (!container) return;
  try {
    const { BiologyLabScene } = await import('./lab/scene.js');
    if (!container.isConnected || state.page !== 'lab') return;
    labScene = new BiologyLabScene(container, experiment, (name) => {
      state.selectedLabObject = name;
      const info = document.querySelector('#scene-selection');
      if (info) {
        const descriptions = {
          'Cell wall': 'A rigid outer layer that supports and protects plant cells.',
          'Cell membrane': 'A selectively permeable boundary around the cell.',
          Nucleus: 'Contains genetic material and helps direct cell activities.',
          Cytoplasm: 'Jelly-like material where many cell reactions take place.',
          'Central vacuole': 'Stores cell sap and helps maintain cell pressure.',
          Chloroplast: 'Contains chlorophyll and is a site of photosynthesis.',
          'Left guard cell': 'Changes shape to help open or close a stomatal pore.',
          'Right guard cell': 'Works with its partner to regulate the stomatal pore.',
          'Stomatal pore': 'Opening for gas exchange and water-vapour loss.',
          Xylem: 'Conducts water and dissolved minerals through a plant.',
          Phloem: 'Transports sugars made by the plant.',
          'Right atrium': 'Receives oxygen-poor blood returning from the body.',
          'Right ventricle': 'Pumps oxygen-poor blood toward the lungs.',
          'Left atrium': 'Receives oxygen-rich blood from the lungs.',
          'Left ventricle': 'Pumps oxygen-rich blood to the body.',
          Petal: 'May attract pollinators to the flower.',
          Sepal: 'Protects the flower while it is a bud.',
          Stamen: 'The male flower part that produces pollen.',
          Pistil: 'The female flower part containing the ovary and ovules.',
          'Left lung': 'Expands as air enters during inhalation.',
          'Right lung': 'Exchanges gases between air and blood.',
          Diaphragm: 'Muscle that changes chest volume during breathing.',
        };
        info.innerHTML = `<b>${escapeHTML(name)}</b><small>${escapeHTML(descriptions[name] || 'Select and explore this piece of laboratory equipment.')}</small>`;
        info.hidden = false;
      }
    }, (error) => {
      console.error('The 3D Biology Lab could not initialize.', error);
      container.innerHTML = '<div class="fallback-scene"><span>◉</span><strong>3D view is unavailable here.</strong><p>You can still follow the experiment steps and use the controls in 2D.</p></div>';
      if (loading) loading.hidden = true;
      notify('3D graphics are unavailable in this browser. The experiment controls remain usable.');
    });
    if (loading) loading.hidden = true;
    labScene?.update(state.params);
  } catch (error) {
    console.error('The 3D Biology Lab could not initialize.', error);
    container.innerHTML = '<div class="fallback-scene"><span>◉</span><strong>3D view is unavailable here.</strong><p>You can still follow the experiment steps and use the controls in 2D.</p></div>';
    if (loading) loading.hidden = true;
    notify('3D graphics are unavailable in this browser. The experiment controls remain usable.');
  }
}

function refreshLab() {
  const experiment = currentExperiment();
  if (!experiment || state.page !== 'lab') return;
  const panel = document.querySelector('.lab-control-content');
  if (panel) panel.innerHTML = controlPanelMarkup(experiment);
  labScene?.update(state.params);
}

function setParameter(name, value) {
  state.params[name] = value;
  labScene?.update(state.params);
  const label = document.querySelector(`[data-param="${name}"]`)?.closest('.range-control')?.querySelector('b');
  if (label) {
    const unit = name === 'zoom' ? '×' : '%';
    label.textContent = `${value}${unit}`;
  }
}

function addRecent(id) {
  state.progress.recent = [id, ...state.progress.recent.filter((item) => item !== id)].slice(0, 8);
}

function defaultParams(experiment) {
  return {
    open: false, water: 70, stage: 0, light: 65, co2: 1, zoom: 2, slide: false, identified: [],
    salt: 0, breathing: 55, inhale: false, pulse: false, sugar: 70, warmth: 65,
    fermentation: 45, sample: 'Potato', iodine: false, cross: null, traitA: 'T', traitB: 't',
    chain: [], signalStage: -1, tested: false, selectedPart: '',
    ...({
      'plant-cell': { water: 70 },
      stomata: { open: false },
      'seed-germination': { water: 70, stage: 0 },
      photosynthesis: { light: 65, water: 1, co2: 1 },
      'onion-peel': { slide: false, zoom: 2, identified: [] },
      'cheek-cells': { slide: false, zoom: 2, identified: [] },
      osmosis: { salt: 0 },
      'respiration-model': { breathing: 55, inhale: false },
      'human-heart': { pulse: false },
      'flower-structure': { selectedPart: '' },
      'mendelian-inheritance': { genotypeA: 'Tt', genotypeB: 'Tt', cross: null },
      'food-chain': { chain: [] },
    }[experiment.id] || {}),
  };
}

function enterLab(id) {
  const experiment = getExperiment(id);
  if (!experiment) return;
  stopScene();
  state.activeId = id;
  state.params = defaultParams(experiment);
  state.selectedLabObject = '';
  state.recorded = false;
  state.revealed = false;
  addRecent(id);
  saveProgress();
  state.page = 'lab';
  render();
}

function handleAction(action, target) {
  const experiment = currentExperiment();
  if (action === 'home') { go('home'); return; }
  if (action === 'library') { state.filterClass = 'all'; go('library'); return; }
  if (action === 'dashboard') { go('dashboard'); return; }
  if (action === 'about') { go('about'); return; }
  if (action === 'select-class') {
    state.filterClass = target.dataset.grade;
    state.search = '';
    go('library');
    return;
  }
  if (action === 'filter-class') {
    state.filterClass = target.dataset.grade;
    const scrollY = window.scrollY;
    render();
    window.scrollTo(0, scrollY);
    return;
  }
  if (action === 'open-experiment') {
    state.activeId = target.dataset.id;
    go('detail');
    return;
  }
  if (action === 'start-experiment') { enterLab(target.dataset.id); return; }
  if (action === 'toggle-menu') { document.querySelector('.main-nav')?.classList.toggle('nav-open'); return; }
  if (action === 'reset-lab' && experiment) { enterLab(experiment.id); return; }
  if (action === 'record-observation') {
    state.recorded = true;
    refreshObservation();
    refreshWorkflow();
    return;
  }
  if (action === 'show-results') {
    state.revealed = true;
    refreshObservation();
    refreshWorkflow();
    const column = document.querySelector('.lab-view-column');
    if (column && !column.querySelector('.result-panel')) {
      column.insertAdjacentHTML('beforeend', `<div class="result-panel"><div><span>RESULT</span><p>${escapeHTML(experiment.result)}</p></div><div><span>CONCLUSION</span><p>${escapeHTML(experiment.conclusion)}</p></div><button class="button button-dark" data-action="start-quiz">Take the 3-question quiz <span>↗</span></button></div>`);
    }
    return;
  }
  if (action === 'start-quiz') {
    state.quizIndex = 0;
    state.selectedAnswer = null;
    state.answers = [];
    go('quiz');
    return;
  }
  if (action === 'return-lab') { go('lab'); return; }
  if (action === 'answer') {
    state.selectedAnswer = Number(target.dataset.answer);
    document.querySelectorAll('.quiz-option').forEach((option) => option.classList.toggle('quiz-selected', option === target));
    const next = document.querySelector('[data-action="next-question"]');
    if (next) next.disabled = false;
    return;
  }
  if (action === 'next-question') {
    if (state.selectedAnswer === null || !experiment) return;
    state.answers.push(state.selectedAnswer);
    if (state.quizIndex < experiment.quiz.length - 1) {
      state.quizIndex += 1;
      state.selectedAnswer = null;
      render();
    } else {
      const score = experiment.quiz.reduce((sum, question, index) => sum + (question.answer === state.answers[index] ? 1 : 0), 0);
      state.score = score;
      state.progress.completed[experiment.id] = new Date().toISOString();
      state.progress.scores[experiment.id] = score;
      addRecent(experiment.id);
      saveProgress();
      go('results');
    }
    return;
  }
  if (action === 'retry-quiz') {
    state.quizIndex = 0;
    state.selectedAnswer = null;
    state.answers = [];
    go('quiz');
    return;
  }
  if (action === 'set-salt') { state.params.salt = Number(target.dataset.salt); refreshLab(); return; }
  if (action === 'toggle-stomata') { state.params.open = !state.params.open; refreshLab(); return; }
  if (action === 'toggle-water') { state.params.water = state.params.water ? 0 : 1; refreshLab(); return; }
  if (action === 'toggle-co2') { state.params.co2 = state.params.co2 ? 0 : 1; refreshLab(); return; }
  if (action === 'advance-germination') {
    if (state.params.water < 20) { notify('Add at least 20% water before advancing germination.'); return; }
    state.params.stage = Math.min(3, state.params.stage + 1);
    refreshLab();
    return;
  }
  if (action === 'place-slide') { state.params.slide = !state.params.slide; refreshLab(); return; }
  if (action === 'identify') {
    const identified = state.params.identified || [];
    state.params.identified = identified.includes(target.dataset.name) ? identified.filter((name) => name !== target.dataset.name) : [...identified, target.dataset.name];
    refreshLab();
    return;
  }
  if (action === 'breathe') { state.params.inhale = !state.params.inhale; refreshLab(); return; }
  if (action === 'pulse-heart') { state.params.pulse = !state.params.pulse; refreshLab(); return; }
  if (action === 'flower-part') { state.params.selectedPart = target.dataset.name; state.selectedLabObject = target.dataset.name; refreshLab(); return; }
  if (action === 'trait') { state.params[target.dataset.parent === 'a' ? 'genotypeA' : 'genotypeB'] = target.dataset.trait; state.params.cross = null; refreshLab(); return; }
  if (action === 'run-cross') {
    const gametesA = [...(state.params.genotypeA || 'Tt')];
    const gametesB = [...(state.params.genotypeB || 'Tt')];
    state.params.cross = gametesA.flatMap((alleleA) => gametesB.map((alleleB) => [alleleA, alleleB].sort((a, b) => a === 'T' ? -1 : b === 'T' ? 1 : 0).join('')));
    refreshLab();
    return;
  }
  if (action === 'chain-organism') {
    const chain = state.params.chain || [];
    const key = target.dataset.organism;
    state.params.chain = chain.includes(key) ? chain.filter((item) => item !== key) : [...chain, key].sort((a, b) => ['grass', 'rabbit', 'fox'].indexOf(a) - ['grass', 'rabbit', 'fox'].indexOf(b));
    refreshLab();
    return;
  }
  if (action === 'reflex-step') { state.params.signalStage = Math.min(4, state.params.signalStage + 1); refreshLab(); return; }
  if (action === 'apply-iodine') { state.params.iodine = true; refreshLab(); return; }
  if (action === 'sample') { state.params.sample = target.dataset.sample; state.params.iodine = false; refreshLab(); return; }
  if (action === 'run-leaf-test') { state.params.tested = true; refreshLab(); return; }
  if (action === 'select-organelle' || action === 'select-chamber' || action === 'tooth' || action === 'select-bone' || action === 'classify' || action === 'select-organ') {
    state.selectedLabObject = target.dataset.name;
    if (action === 'select-organelle' || action === 'select-chamber') {
      const label = document.querySelector('#scene-selection');
      if (label) {
        label.innerHTML = `<b>${escapeHTML(target.dataset.name)}</b><small>${escapeHTML(action === 'select-organelle' ? ({
          'Cell wall': 'Supports and protects the plant cell.',
          'Cell membrane': 'Controls what enters and leaves the cell.',
          Nucleus: 'Directs cell activities.',
          Cytoplasm: 'Where many cell reactions take place.',
          'Central vacuole': 'Stores cell sap and helps maintain cell pressure.',
          Chloroplast: 'Captures light energy for photosynthesis.',
        }[target.dataset.name] || 'A specialized part of the cell.') : 'Select a chamber in the model to trace the path of blood.')}</small>`;
        label.hidden = false;
      }
    }
    refreshLab();
    return;
  }
  if (action === 'generic-step') {
    state.selectedLabObject = experiment?.steps[Number(target.dataset.step)] || '';
    refreshLab();
  }
}

function refreshObservation() {
  const block = document.querySelector('.lab-observation');
  if (block) {
    block.classList.add('observation-visible');
    const small = block.querySelector('small');
    const bold = block.querySelector('b');
    const button = block.querySelector('button');
    if (small) small.textContent = currentExperiment()?.observation || '';
    if (bold) bold.textContent = 'Observation recorded';
    if (button) { button.textContent = 'See the result →'; button.dataset.action = 'show-results'; }
  }
}

function refreshWorkflow() {
  const card = document.querySelector('.workflow-steps');
  if (card) card.innerHTML = ['Review the guide', 'Try the model', 'Record an observation', 'Check your result'].map((step, index) => {
    const done = index === 0 || (state.recorded && index <= 2) || (state.revealed && index === 3);
    const current = !done && index === (state.recorded ? 3 : 1);
    return `<div class="workflow-step ${done ? 'workflow-done' : ''} ${current ? 'workflow-current' : ''}"><i>${done ? '✓' : index + 1}</i><span>${step}</span></div>`;
  }).join('');
}

function bindEvents() {
  root.onclick = (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    handleAction(target.dataset.action, target);
  };
  root.oninput = (event) => {
    if (event.target.dataset.input === 'search') {
      state.search = event.target.value;
      const selection = event.target.selectionStart;
      render();
      const input = document.querySelector('[data-input="search"]');
      input?.focus();
      input?.setSelectionRange(selection, selection);
    }
    if (event.target.dataset.param) setParameter(event.target.dataset.param, Number(event.target.value));
  };
  root.onchange = (event) => {
    if (event.target.dataset.param && state.page === 'lab') refreshLab();
  };
  root.onkeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (state.page !== 'library') { state.page = 'library'; render(); }
      document.querySelector('[data-input="search"]')?.focus();
    }
  };
}

render();
