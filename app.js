const details = {
  'youtube-ai-editor': { description: 'Editor de vídeo local que transcribe grabaciones y selecciona fragmentos mediante Whisper, modelos de lenguaje y FFmpeg.', image: 'assets/youtube-ai-editor.png', label: 'Inteligencia artificial' },
  'Live-2-Smell-fragancias': { description: 'Explora 307 fragancias por nombre, inspiración, familia olfativa y notas; abre cada ficha para ver sus detalles.', image: 'assets/live-2-smell.png', label: 'Catálogo navegable' },
  'Flota-de-Indias': { description: 'Prototipo de estrategia económica y naval: organiza expediciones, comercia con América y completa el tornaviaje.', image: 'assets/flota.png', label: 'Juego de estrategia' },
  'Carta-Clara': { description: 'Web y colección de ejemplos para una marca editorial especializada en newsletters claras y cuidadas.', image: 'assets/carta-clara.png', label: 'Diseño web' },
  Recetario: { description: 'Recetario familiar ilustrado con recetas de la familia, maquetas editoriales y ediciones en PDF.', image: 'assets/recetario.png', label: 'Diseño editorial' },
  'Extinct-animals-art': { description: 'Generador local de láminas ilustradas de especies extintas, con paisajes y texturas de acuarela.', image: 'assets/animales.png', label: 'Arte generativo' },
  'Newsletter-Matthew': { description: 'Newsletter semanal con ejercicios de neurociencia, idiomas y música, además de noticias de España.', image: 'assets/newsletter.png', label: 'Newsletter' },
  'Newsletter-con-Python': { description: 'Newsletter automatizada con Python y GitHub Actions que reúne noticias, contenidos de idiomas y un test de abogacía.', image: 'assets/newsletter-python.png', label: 'Automatización' },
  'App-Hazmelacompra': { description: 'Prototipo de compra en varios supermercados con una sola entrega, seguimiento de pedidos y panel de reparto.', image: 'assets/hazmelacompra.png', label: 'Aplicación web' },
  'Power-Bi': { description: 'Informes de Power BI sobre atributos, compradores y operaciones, con documentación para interpretar sus visualizaciones.', image: 'assets/power-bi.svg', label: 'Visualización' },
  Prediction_views_ML: { description: 'Proyecto de predicción de visualizaciones mediante aprendizaje automático.', image: 'assets/prediction-views.png', label: 'Machine learning' },
  'EDA-SirAlatriste-Youtube-Channel': { description: 'Análisis exploratorio de datos del canal de YouTube Sir Alatriste.', image: 'assets/youtube-eda.png', imagePosition: 'center', label: 'Análisis de datos' },
  API_Predictions: { description: 'Proyecto de predicciones y trabajo con datos mediante API.', image: 'assets/api-predictions.png', label: 'Datos' },
  'Data-Science-Brau-Recopilations': { description: 'Recopilación personal de materiales y recursos de ciencia de datos.', image: 'assets/data-science-resources.svg', label: 'Recursos' }
};

const hiddenRepos = new Set(['braugilabert.github.io', 'braugilabert']);
const grid = document.querySelector('#repos');
const status = document.querySelector('#status');
let repos = [];
let filter = 'all';
let live = false;

function el(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value) node.textContent = value;
  return node;
}

function render() {
  grid.replaceChildren();
  const visible = repos.filter(repo => !hiddenRepos.has(repo.name));
  const selected = filter === 'year'
    ? visible.filter(repo => repo.pushed_at && Date.now() - new Date(repo.pushed_at).getTime() <= 365.25 * 864e5)
    : visible;

  for (const repo of selected) {
    const project = details[repo.name] || {};
    const isDemo = repo.name === 'youtube-ai-editor';
    const isLiveSmell = repo.name === 'Live-2-Smell-fragancias';
    const card = el('a', 'card');
    card.href = isDemo ? '#demo-youtube-ai-editor' : isLiveSmell ? '#demo-live-2-smell' : repo.html_url;
    if (!isDemo && !isLiveSmell) {
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
    }
    card.setAttribute('aria-label', isDemo || isLiveSmell ? `Abrir ${project.label} de ${repo.name}` : `Abrir repositorio ${repo.name}`);

    if (project.image) {
      const image = el('img', 'card-image');
      image.src = project.image;
      image.alt = `Vista previa de ${repo.name}`;
      image.loading = 'lazy';
      if (project.imagePosition) image.style.objectPosition = project.imagePosition;
      card.append(image);
    } else {
      const visual = el('div', 'card-visual');
      visual.append(el('span', 'visual-mark', '✳'), el('span', 'visual-label', project.label || repo.language || 'Proyecto'));
      card.append(visual);
    }

    const body = el('div', 'card-body');
    const top = el('div', 'card-top');
    top.append(
      el('span', '', isDemo ? 'Demo interactiva' : project.label || repo.language || 'Repositorio'),
      el('span', '', isDemo ? '▶' : isLiveSmell ? '⌕' : '↗')
    );
    body.append(top, el('h3', '', repo.name.replace(/[-_]/g, ' ')));
    body.append(el('p', '', project.description || repo.description || 'Este repositorio todavía no tiene una descripción disponible.'));

    const bottom = el('div', 'card-bottom');
    bottom.append(
      el('span', '', repo.language || 'GitHub'),
      el('span', '', repo.pushed_at
        ? `Actualizado ${new Intl.DateTimeFormat('es-ES', { month: 'short', year: 'numeric' }).format(new Date(repo.pushed_at))}`
        : isDemo ? 'Abrir demo' : isLiveSmell ? 'Buscar fragancias' : 'Ver repositorio')
    );
    body.append(bottom);
    card.append(body);
    grid.append(card);
  }

  status.textContent = live
    ? selected.length ? 'Datos públicos de GitHub · Ordenados por última actividad.' : 'No hay repositorios con actividad en el último año.'
    : filter === 'year'
      ? 'No se han podido consultar las fechas de GitHub. Prueba de nuevo más tarde.'
      : 'Mostrando una selección de proyectos. No se han podido consultar los datos actuales de GitHub.';
}

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    filter = button.dataset.filter;
    render();
  });
});

async function loadRepos() {
  try {
    const response = await fetch('https://api.github.com/users/braugilabert/repos?per_page=100&sort=pushed');
    if (!response.ok) throw new Error(`GitHub respondió ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('La respuesta de GitHub no es una lista de repositorios');
    repos = data
      .filter(repo => !repo.archived)
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    live = true;
  } catch {
    repos = Object.entries(details).map(([name, project]) => ({
      name,
      description: project.description,
      html_url: `https://github.com/braugilabert/${name}`
    }));
  }
  render();
}

function route() {
  const showDemo = location.hash === '#demo-youtube-ai-editor';
  const showLiveSmell = location.hash === '#demo-live-2-smell' || location.hash.startsWith('#l2s-');
  document.querySelector('#portfolio-page').hidden = showDemo || showLiveSmell;
  document.querySelector('#project-page').hidden = !showDemo;
  document.querySelector('#live2smell-page').hidden = !showLiveSmell;
  document.title = showDemo
    ? 'YouTube AI Editor · Demo'
    : showLiveSmell ? 'Live 2 Smell · Catálogo de fragancias' : 'Braulio Gilabert · Proyectos';
  if (showDemo) {
    window.scrollTo(0, 0);
  } else if (showLiveSmell && location.hash === '#demo-live-2-smell') {
    window.scrollTo(0, 0);
  } else if (location.hash === '#proyectos') {
    requestAnimationFrame(() => document.querySelector('#proyectos').scrollIntoView());
  }
}

window.addEventListener('hashchange', route);
route();
loadRepos();

const l2sGrid = document.querySelector('#l2s-products');
const l2sSearch = document.querySelector('#l2s-search');
const l2sSort = document.querySelector('#l2s-sort');
const l2sCount = document.querySelector('#l2s-result-count');
const l2sStatus = document.querySelector('#l2s-status');
const l2sEmpty = document.querySelector('#l2s-empty');
const l2sDialog = document.querySelector('#l2s-product-dialog');
let l2sCatalog = [];
let l2sSection = 'Todas';
let l2sRange = 'Todas';

function normalizeText(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

function renderLive2Smell() {
  const terms = normalizeText(l2sSearch.value.trim()).split(/\s+/).filter(Boolean);
  let matches = l2sCatalog.filter(product => {
    if (l2sSection !== 'Todas' && product.section !== l2sSection) return false;
    if (l2sRange !== 'Todas' && product.range !== l2sRange) return false;
    const searchable = normalizeText([
      product.id,
      product.name,
      product.inspiration,
      product.section,
      product.range,
      ...product.details
    ].join(' '));
    return terms.every(term => searchable.includes(term));
  });

  if (l2sSort.value === 'nombre') {
    matches = matches.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }
  l2sCount.textContent = `${matches.length} ${matches.length === 1 ? 'fragancia' : 'fragancias'}`;
  l2sEmpty.hidden = matches.length > 0;
  l2sGrid.replaceChildren();

  for (const product of matches) {
    const card = el('article', 'l2s-product-card');
    const artwork = el('div', 'l2s-product-art');
    artwork.setAttribute('aria-hidden', 'true');
    artwork.append(el('span', 'l2s-product-number', `Nº ${Number(product.id)}`));

    const meta = el('div', 'l2s-product-meta');
    meta.append(el('span', '', product.section), el('span', '', product.range));
    const info = el('div', 'l2s-product-info');
    info.append(el('h3', '', product.name));
    info.append(el('p', 'l2s-inspiration', product.inspiration));
    const family = product.details.find(detail => normalizeText(detail).startsWith('familia olfativa'));
    if (family) info.append(el('p', 'l2s-family', family));
    const button = el('button', 'l2s-detail-button', 'Ver notas y detalles');
    button.type = 'button';
    button.dataset.productKey = product.key;
    info.append(button);
    card.append(artwork, meta, info);
    l2sGrid.append(card);
  }
}

async function loadLive2SmellCatalog() {
  try {
    const response = await fetch('./assets/live2smell-catalog.json');
    if (!response.ok) throw new Error(`El catálogo respondió ${response.status}`);
    const products = await response.json();
    if (!Array.isArray(products) || !products.every(product =>
      product.key && product.name && product.inspiration && Array.isArray(product.details))) {
      throw new Error('El catálogo tiene un formato inesperado');
    }
    l2sCatalog = products;
    document.querySelector('.l2s-count strong').textContent = String(products.length);
    l2sStatus.textContent = 'Busca por nombre de fragancia, perfume de inspiración, familia olfativa o notas.';
    renderLive2Smell();
  } catch (error) {
    l2sStatus.textContent = 'No se pudo cargar el catálogo. Vuelve a intentarlo con conexión.';
    console.error('No se pudo cargar el catálogo de Live 2 Smell:', error);
  }
}

document.querySelectorAll('.l2s-section-tab').forEach(button => {
  button.addEventListener('click', () => {
    l2sSection = button.dataset.section;
    document.querySelectorAll('.l2s-section-tab').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    renderLive2Smell();
  });
});

document.querySelectorAll('.l2s-range-tab').forEach(button => {
  button.addEventListener('click', () => {
    l2sRange = button.dataset.range;
    document.querySelectorAll('.l2s-range-tab').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    renderLive2Smell();
  });
});

l2sSearch.addEventListener('input', renderLive2Smell);
l2sSort.addEventListener('change', renderLive2Smell);
l2sGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-product-key]');
  if (!button) return;
  const product = l2sCatalog.find(item => item.key === button.dataset.productKey);
  if (!product) return;

  document.querySelector('#l2s-dialog-title').textContent = product.name;
  document.querySelector('#l2s-dialog-range').textContent = `${product.section} · ${product.range} · Nº ${Number(product.id)}`;
  document.querySelector('#l2s-dialog-inspiration').textContent = product.inspiration;
  const details = document.querySelector('#l2s-dialog-details');
  details.replaceChildren();
  if (product.details.length) {
    product.details.forEach(detail => details.append(el('p', '', detail)));
  } else {
    details.append(el('p', '', 'Información olfativa pendiente de completar.'));
  }
  l2sDialog.showModal();
});

document.querySelectorAll('.l2s-dialog-close,.l2s-dialog-continue').forEach(button => {
  button.addEventListener('click', () => l2sDialog.close());
});
l2sDialog.addEventListener('click', event => {
  if (event.target === l2sDialog) l2sDialog.close();
});
loadLive2SmellCatalog();

const installButton = document.querySelector('#install-app');
const installHelp = document.querySelector('#install-help');
const installInstructions = document.querySelector('#install-instructions');
let installPrompt;

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener('appinstalled', () => {
  installButton.hidden = true;
  installPrompt = null;
});

installButton.addEventListener('click', async () => {
  if (installPrompt) {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    return;
  }

  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  installInstructions.textContent = isAppleMobile
    ? 'En Safari, toca el botón Compartir y elige «Añadir a pantalla de inicio».'
    : 'Abre el menú de tu navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio».';
  installHelp.showModal();
});

if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
  installButton.hidden = true;
}

const fileInput = document.querySelector('#video-file');
const video = document.querySelector('#video-preview');
const videoName = document.querySelector('#video-name');
const videoEmpty = document.querySelector('#video-empty');
let videoUrl;
let pendingSeek;

document.querySelector('#choose-video').addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('video/')) {
    videoName.textContent = 'El archivo seleccionado no parece ser un vídeo. Prueba con otro archivo.';
    fileInput.value = '';
    return;
  }

  if (videoUrl) URL.revokeObjectURL(videoUrl);
  videoUrl = URL.createObjectURL(file);
  pendingSeek = undefined;
  video.src = videoUrl;
  video.hidden = false;
  videoEmpty.hidden = true;
  videoName.textContent = `${file.name} · Vista previa local`;
});

video.addEventListener('loadedmetadata', () => {
  if (pendingSeek !== undefined) {
    video.currentTime = Math.min(pendingSeek, video.duration);
    pendingSeek = undefined;
  }
});

video.addEventListener('error', () => {
  videoName.textContent = 'No se ha podido reproducir este archivo en el navegador. Prueba con otro formato de vídeo.';
});

document.querySelectorAll('.moment').forEach(moment => {
  moment.addEventListener('click', () => {
    if (!video.src) {
      videoName.textContent = 'Elige primero un vídeo de tu dispositivo para navegar por sus momentos.';
      document.querySelector('#choose-video').focus();
      return;
    }
    const seekTo = Number(moment.dataset.seconds);
    if (!Number.isFinite(video.duration)) {
      pendingSeek = seekTo;
      videoName.textContent = 'Preparando el vídeo para saltar al momento seleccionado…';
      return;
    }
    video.currentTime = Math.min(seekTo, video.duration);
  });
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
      console.error('No se pudo preparar el modo sin conexión:', error);
    });
  });
}

// El ancho simulado activa las mismas reglas adaptables que usa la aplicación.
const viewSwitch = document.querySelector('#view-switch');
const viewport = document.querySelector('meta[name="viewport"]');
const mobileRules = document.createElement('style');
mobileRules.id = 'simulated-mobile-rules';
let mobileCss = '';
for (const sheet of document.styleSheets) {
  try {
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSMediaRule)) continue;
      const match = rule.conditionText.match(/^\s*\(\s*max-width\s*:\s*(\d+)px\s*\)\s*$/i);
      if (!match || Number(match[1]) < 390) continue;
      for (const inner of rule.cssRules) {
        if (!(inner instanceof CSSStyleRule)) continue;
        const selectors = inner.selectorText.split(',').map(selector => `html[data-view="mobile"] ${selector.trim()}`).join(',');
        mobileCss += `${selectors}{${inner.style.cssText}}\n`;
      }
    }
  } catch (error) {
    // Las hojas de otros orígenes pueden impedir leer sus reglas.
  }
}
mobileRules.textContent = mobileCss;
document.head.appendChild(mobileRules);

let currentView = window.matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop';
function setView(view) {
  currentView = view;
  document.documentElement.dataset.view = view;
  viewport.content = view === 'desktop' ? 'width=1280' : 'width=device-width,initial-scale=1';
  const next = view === 'mobile' ? 'escritorio' : 'móvil';
  viewSwitch.textContent = `Ver versión de ${next}`;
  viewSwitch.setAttribute('aria-label', `Cambiar a la versión de ${next}`);
}
viewSwitch.addEventListener('click', () => setView(currentView === 'mobile' ? 'desktop' : 'mobile'));
setView(currentView);
