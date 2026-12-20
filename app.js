const details = {
  'youtube-ai-editor': { description: 'Editor de vídeo local que transcribe grabaciones y selecciona fragmentos mediante Whisper, modelos de lenguaje y FFmpeg.', image: 'assets/youtube-ai-editor.png', label: 'Inteligencia artificial' },
  'Flota-de-Indias': { description: 'Prototipo de estrategia económica y naval: organiza expediciones, comercia con América y completa el tornaviaje.', image: 'assets/flota.png', label: 'Juego de estrategia' },
  'Carta-Clara': { description: 'Web y colección de ejemplos para una marca editorial especializada en newsletters claras y cuidadas.', image: 'assets/carta-clara.png', label: 'Diseño web' },
  Recetario: { description: 'Recetario familiar ilustrado con recetas de la familia, maquetas editoriales y ediciones en PDF.', image: 'assets/recetario.png', label: 'Diseño editorial' },
  'Extinct-animals-art': { description: 'Generador local de láminas ilustradas de especies extintas, con paisajes y texturas de acuarela.', image: 'assets/animales.png', label: 'Arte generativo' },
  'Newsletter-Matthew': { description: 'Newsletter semanal con ejercicios de neurociencia, idiomas y música, además de noticias de España.', image: 'assets/newsletter.png', label: 'Newsletter' },
  'Newsletter-con-Python': { description: 'Newsletter automatizada con Python y GitHub Actions que reúne noticias, contenidos de idiomas y un test de abogacía.', image: 'assets/newsletter-python.png', label: 'Automatización' },
  'App-Hazmelacompra': { description: 'Prototipo de compra en varios supermercados con una sola entrega, seguimiento de pedidos y panel de reparto.', image: 'assets/hazmelacompra.png', label: 'Aplicación web' },
  'Live-2-Smell-fragancias': { description: 'Catálogos y prototipo web de fragancias, con búsqueda, filtros y fichas de producto.', image: 'assets/live-2-smell.png', label: 'Catálogo web' },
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
    const card = el('a', 'card');
    card.href = isDemo ? '#demo-youtube-ai-editor' : repo.html_url;
    if (!isDemo) {
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
    }
    card.setAttribute('aria-label', isDemo ? `Abrir demo de ${repo.name}` : `Abrir repositorio ${repo.name}`);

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
      el('span', '', isDemo ? '▶' : '↗')
    );
    body.append(top, el('h3', '', repo.name.replace(/[-_]/g, ' ')));
    body.append(el('p', '', project.description || repo.description || 'Este repositorio todavía no tiene una descripción disponible.'));

    const bottom = el('div', 'card-bottom');
    bottom.append(
      el('span', '', repo.language || 'GitHub'),
      el('span', '', repo.pushed_at
        ? `Actualizado ${new Intl.DateTimeFormat('es-ES', { month: 'short', year: 'numeric' }).format(new Date(repo.pushed_at))}`
        : isDemo ? 'Abrir demo' : 'Ver repositorio')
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
  document.querySelector('#portfolio-page').hidden = showDemo;
  document.querySelector('#project-page').hidden = !showDemo;
  document.title = showDemo ? 'YouTube AI Editor · Demo' : 'Braulio Gilabert · Proyectos';
  if (showDemo) {
    window.scrollTo(0, 0);
  } else if (location.hash === '#proyectos') {
    requestAnimationFrame(() => document.querySelector('#proyectos').scrollIntoView());
  }
}

window.addEventListener('hashchange', route);
route();
loadRepos();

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
