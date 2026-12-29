'use strict';

const menu=document.querySelector('.menu-toggle'),links=document.querySelector('.nav-links');
function closeMenu(){links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menú')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))closeMenu()});
const services={support:{title:'Atención al cliente',intro:'Un equipo que conoce tus procesos y acompaña a cada persona hasta encontrar una respuesta.',items:['Atención de consultas y requerimientos por los canales definidos para tu operación.','Orientación y soporte técnico u operativo de primer nivel.','Seguimiento de incidencias y derivación cuando se necesita apoyo especializado.','Retroalimentación sobre necesidades y problemas detectados en la atención.'],select:'Mesa de ayuda y atención al cliente'},sales:{title:'Gestión comercial',intro:'Damos continuidad a las oportunidades comerciales con personas que orientan y acompañan al cliente.',items:['Prospección y contacto con potenciales clientes.','Seguimiento de interesados y resolución de consultas.','Acompañamiento en procesos de adhesión y revisión de documentación.','Gestión del contacto hasta el cierre del proceso comercial.'],select:'Gestión comercial'},research:{title:'Encuestas y estudios de mercado',intro:'Recogemos la voz de tus clientes para apoyar tus decisiones y tus estudios de mercado.',items:['Encuestas telefónicas asistidas por computador (CATI).','Medición de satisfacción y seguimiento de experiencias.','Estudios telefónicos de mercado según los segmentos definidos.','Campañas para empresas y agencias de investigación.'],select:'Encuestas e investigación'},outbound:{title:'Contacto saliente',intro:'Mantenemos una comunicación proactiva con tus clientes en los momentos que tu operación necesita.',items:['Seguimiento de solicitudes y procesos.','Confirmación de eventos y comunicación de información.','Campañas de cobranza y recordatorios.','Coordinación del alcance y los canales para cada campaña.'],select:'Contacto y seguimiento'},monitoring:{title:'Monitoreo digital',intro:'Escuchamos lo que ocurre en el entorno digital para comprender mejor a tu audiencia.',items:['Monitoreo de conversaciones en redes sociales.','Información sobre la percepción de tu marca o servicio.','Identificación de señales y necesidades relevantes para tu equipo.','Reportería para apoyar la mejora del servicio.'],select:'Monitoreo digital'}};
services.audit={title:'Auditorías de calidad',intro:'Revisamos interacciones y materiales para comprobar el cumplimiento de los criterios definidos por tu empresa.',items:['Evaluación de grabaciones de llamadas.','Revisión de documentos y vídeos.','Aplicación de pautas de evaluación definidas por el cliente.','Identificación de oportunidades para mejorar la calidad.']};
services.support.title = 'Atención al cliente y mesa de ayuda';
services.ai = {
  title: 'IA y automatización',
  intro: 'Evaluamos estas aplicaciones según el alcance, los permisos y las integraciones de cada proyecto.',
  items: [
    'Voicebot para consultas frecuentes, confirmaciones y agendamiento.',
    'Chatbot web o de WhatsApp con integraciones autorizadas.',
    'Automatización del registro y la clasificación de solicitudes.',
    'Transcripción y analítica de calidad en proyectos autorizados.',
    'Atención híbrida con derivación a un ejecutivo.'
  ]
};
const dialog=document.querySelector('#service-dialog');let currentService;
document.addEventListener('click',e=>{const button=e.target.closest('[data-service]');if(!button)return;currentService=services[button.dataset.service];document.querySelector('#dialog-title').textContent=currentService.title;document.querySelector('#dialog-intro').textContent=currentService.intro;const list=document.querySelector('#dialog-list');list.replaceChildren(...currentService.items.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));dialog.showModal()});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#dialog-cta').addEventListener('click',e=>{e.preventDefault();dialog.close();openContact(currentService.title)});
document.querySelectorAll('.tech-features details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.tech-features details').forEach(other=>{if(other!==d)other.open=false})}));

const commercialForm = document.querySelector('#comercial');

function openContact(service) {
  if (service) {
    const message = commercialForm.elements.message;
    if (!message.value.trim()) message.value = 'Me interesa ' + service + '.';
  }
  location.hash = 'comercial';
  commercialForm.querySelector('h3').focus({preventScroll:true});
  commercialForm.scrollIntoView({block:'start'});
}
document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => openContact()));
document.querySelectorAll('dialog:not(#service-dialog)').forEach(panel => {
  panel.querySelector('.dialog-close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    const rect = panel.getBoundingClientRect();
    if (event.target === panel && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) panel.close();
  });
});
document.querySelectorAll('[data-legal]').forEach(button => button.addEventListener('click', () => {
  const privacy = button.dataset.legal === 'privacy';
  document.querySelector('#legal-title').textContent = privacy ? 'Información de privacidad' : 'Términos y condiciones';
  document.querySelector('#legal-copy').textContent = privacy
    ? 'El formulario comercial dirige tu consulta al equipo comercial de METS. El formulario laboral dirige tus datos y tu currículum al equipo que evalúa postulaciones. La política completa está pendiente de revisión por Gerencia, TI y asesoría jurídica.'
    : 'Los términos de uso están pendientes de revisión por Gerencia, TI y asesoría jurídica.';
  document.querySelector('#legal-dialog').showModal();
}));

const actions = {'Propuesta comercial':'Solicitar propuesta comercial', 'Reunión':'Solicitar una reunión', 'Demostración':'Solicitar una demostración'};
commercialForm.elements.intent.addEventListener('change', event => {
  commercialForm.querySelector('[type=submit] span').textContent = actions[event.target.value];
});
function offerEmail(form, status) {
  const fields = form.elements;
  const commercial = form === commercialForm;
  const recipient = commercial ? 'contacto@mets.cl' : 'selecciondepersonal@mets.cl';
  const subject = commercial ? fields.intent.value : 'Postulación · ' + fields.area.value;
  const lines = [fields.name.value, fields.email.value, commercial ? fields.phone.value : fields.area.value];
  if (commercial) lines.push('', fields.message.value);
  const link = document.createElement('a');
  link.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join(String.fromCharCode(10)));
  link.textContent = 'Abrir mi aplicación de correo';
  status.replaceChildren(commercial
    ? 'El envío directo no está habilitado. Puedes enviar tu solicitud por correo. '
    : 'El envío directo no está habilitado. Para postular por correo, adjunta tu currículum al mensaje. ', link);
}
function encodeFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
document.querySelectorAll('.intake').forEach(form => {
  const fileInput = form.elements.cv;
  if (fileInput) fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    const valid = !file || (file.size > 0 && file.size <= 3 * 1024 * 1024 && /\.(pdf|docx)$/i.test(file.name));
    fileInput.setCustomValidity(valid ? '' : 'Selecciona un PDF o DOCX de hasta 3 MB.');
    if (!valid) fileInput.reportValidity();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    const button = form.querySelector('[type=submit]');
    if (button.disabled) return;
    if (location.protocol === 'file:' || !document.querySelector('meta[name="mets-form-api"]')?.content) {
      offerEmail(form, status);
      return;
    }
    button.disabled = true;
    status.textContent = 'Enviando…';
    try {
      const fields = Object.fromEntries(new FormData(form));
      fields.kind = form.dataset.kind;
      if (fileInput) {
        const cv = fileInput.files[0];
        fields.cv = {name:cv.name, content:await encodeFile(cv)};
      }
      const response = await fetch(document.querySelector('meta[name="mets-form-api"]').content, {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(fields)
      });
      const result = await response.json();
      if (!response.ok || !result.reference) {
        status.textContent = result.error || 'No se pudo confirmar el envío. Conservamos los datos en el formulario.';
        return;
      }
      form.reset();
      if (form === commercialForm) button.querySelector('span').textContent = actions['Propuesta comercial'];
      status.textContent = 'Solicitud recibida. Tu referencia de seguimiento es ' + result.reference + '.';
    } catch {
      status.textContent = 'No se pudo confirmar el envío. Los datos siguen en el formulario.';
    } finally {
      button.disabled = false;
    }
  });
});

const infraItems=[...document.querySelectorAll('[data-infra]')];
let infraIndex=0;
function activateInfra(index){infraIndex=(index+infraItems.length)%infraItems.length;infraItems.forEach((item,i)=>{item.classList.toggle('active',i===infraIndex);item.setAttribute('aria-pressed',String(i===infraIndex))})}
let infraTimer;
function startInfra(){clearInterval(infraTimer);if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)infraTimer=setInterval(()=>{if(!document.hidden)activateInfra(infraIndex+1)},3000)}
infraItems.forEach((b,i)=>b.addEventListener('click',()=>{activateInfra(i);startInfra()}));
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',startInfra);startInfra();
document.querySelector('#year').textContent=new Date().getFullYear();

// Infinite, draggable carousel. Copies provide a seamless visual boundary;
// only the original group is exposed to assistive technology.
function createInfiniteCarousel(shell, {autoplay = false} = {}) {
  const viewport = shell.querySelector('.carousel-window');
  const track = shell.querySelector('.carousel-track');
  const originals = [...track.children];
  const count = originals.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copyGroup = () => originals.map(card => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('button,a,input,[tabindex]').forEach(el => el.setAttribute('tabindex', '-1'));
    return copy;
  });
  track.prepend(...copyGroup());
  track.append(...copyGroup());
  let index = count, step = 0, busy = false, dragging = false, startX = 0, delta = 0;
  let pointer = null, settleTimer, autoTimer, suppressClick = false;
  const render = (animate = false, offset = 0) => {
    track.style.transition = animate && !reducedMotion.matches ? 'transform 500ms cubic-bezier(.22,.61,.36,1)' : 'none';
    track.style.transform = `translate3d(${-index * step + offset}px,0,0)`;
  };
  const normalize = () => {
    clearTimeout(settleTimer);
    index = count + ((index - count) % count + count) % count;
    busy = false;
    render();
  };
  const measure = () => {
    step = originals[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    normalize();
  };
  const advance = (direction) => {
    if (busy || dragging) return;
    busy = true;
    index += direction;
    render(true);
    clearTimeout(settleTimer);
    settleTimer = setTimeout(normalize, reducedMotion.matches ? 0 : 550);
  };
  const resetAuto = () => {
    clearInterval(autoTimer);
    if (autoplay && !reducedMotion.matches) autoTimer = setInterval(() => {
      if (!document.hidden && pointer === null && !track.contains(document.activeElement)) advance(1);
    }, 3000);
  };
  shell.querySelector('.previous').addEventListener('click', () => { advance(-1); resetAuto(); });
  shell.querySelector('.next').addEventListener('click', () => { advance(1); resetAuto(); });
  track.addEventListener('transitionend', e => { if (e.target === track && e.propertyName === 'transform') normalize(); });
  viewport.addEventListener('keydown', e => {
    if (e.target === viewport && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault(); advance(e.key === 'ArrowRight' ? 1 : -1); resetAuto();
    }
  });
  viewport.addEventListener('pointerdown', e => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || busy) return;
    pointer = e.pointerId; startX = e.clientX; delta = 0; dragging = false;
  });
  viewport.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer) return;
    delta = e.clientX - startX;
    if (Math.abs(delta) > 7 && !dragging) {
      dragging = true; suppressClick = true;
      viewport.classList.add('dragging'); viewport.setPointerCapture(pointer);
    }
    if (dragging) render(false, Math.max(-step, Math.min(step, delta)));
  });
  const release = e => {
    if (e.pointerId !== pointer) return;
    const wasDragging = dragging;
    pointer = null; dragging = false; viewport.classList.remove('dragging');
    if (wasDragging) {
      if (Math.abs(delta) > Math.min(60, step * .18)) advance(delta < 0 ? 1 : -1);
      else { render(true); settleTimer = setTimeout(normalize, 550); }
      setTimeout(() => { suppressClick = false; }, 0);
      resetAuto();
    }
  };
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', e => { if (e.pointerId === pointer) { delta = 0; release(e); } });
  viewport.addEventListener('pointerleave', e => { if (!dragging && e.pointerId === pointer) pointer = null; });
  viewport.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  window.addEventListener('resize', measure);
  reducedMotion.addEventListener('change', () => { normalize(); resetAuto(); });
  measure(); resetAuto();
}
createInfiniteCarousel(document.querySelector('.service-carousel'), {autoplay:true});

createInfiniteCarousel(document.querySelector('.results-carousel'), {autoplay:true});

// Background video is revealed only after Vimeo confirms actual playback.
// The poster remains underneath throughout loading, autoplay denial or errors.
function mountBackgroundVideo(container) {
  if (!window.Vimeo?.Player || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const frame = document.createElement('iframe');
  frame.src = `https://player.vimeo.com/video/${container.dataset.videoId}?background=1&autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&controls=0&title=0&byline=0&portrait=0&dnt=1`;
  frame.title = container.dataset.videoId === '1233891269' ? 'Vídeo de fondo METS' : 'Vídeo de fondo: quiénes somos';
  frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  container.append(frame);
  let ratio = 16 / 9;
  const resize = () => {
    const width = Math.ceil(Math.max(container.clientWidth, container.clientHeight * ratio));
    frame.style.width = `${width}px`;
    frame.style.height = `${Math.ceil(width / ratio)}px`;
  };
  resize();
  new ResizeObserver(resize).observe(container);
  const player = new Vimeo.Player(frame);
  const fallback = () => container.classList.remove('video-playing');
  player.on('playing', () => container.classList.add('video-playing'));
  player.on('timeupdate', data => { if (data.seconds > 0) container.classList.add('video-playing'); });
  player.on('error', fallback);
  player.on('pause', fallback);
  player.ready().then(() => {
    Promise.all([player.getVideoWidth(), player.getVideoHeight()]).then(([w,h]) => {
      if (w > 0 && h > 0) { ratio = w / h; resize(); }
    }).catch(() => {});
    player.play().catch(fallback);
  }).catch(fallback);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => {
    if (event.matches) { fallback(); player.pause().catch(() => {}); }
    else player.play().catch(fallback);
  });
}
document.querySelectorAll('.video-background').forEach(container => {
  if (container.closest('#inicio')) mountBackgroundVideo(container);
  else {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { mountBackgroundVideo(container); observer.disconnect(); }
    }, {rootMargin:'300px'});
    observer.observe(container);
  }
});

document.querySelectorAll('[data-tech-channel]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-tech-channel]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)))}));

// Smooth channel orbits, suspended only off screen or when reduced motion is requested.
const atom=document.querySelector('.tech-visual');
const satellites=[...atom.querySelectorAll('[data-tech-channel]')];
satellites.forEach(button=>button.setAttribute('aria-label',button.dataset.techChannel));
const orbitMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let orbitVisible=false,orbitFrame=0,orbitLast=0,orbitAngle=0,orbitX=150,orbitY=150;
function measureOrbit(){
  atom.classList.add('orbiting');
  const badgeWidth=Math.max(...satellites.map(b=>b.offsetWidth));
  const badgeHeight=Math.max(...satellites.map(b=>b.offsetHeight));
  orbitX=Math.max(0,(atom.clientWidth-badgeWidth)/2-8);
  orbitY=Math.max(0,(atom.clientHeight-badgeHeight)/2-12);
  drawOrbit();
}
function drawOrbit(){satellites.forEach((button,index)=>{const angle=orbitAngle-Math.PI/2+index*2*Math.PI/satellites.length;button.style.transform=`translate(${Math.cos(angle)*orbitX}px,${Math.sin(angle)*orbitY}px) translate(-50%,-50%)`})}
function orbitTick(time){
  if(!orbitVisible||document.hidden||orbitMotion.matches){orbitFrame=0;orbitLast=0;return}
  if(orbitLast)orbitAngle+=Math.min(time-orbitLast,50)*2*Math.PI/65000;
  orbitLast=time;drawOrbit();orbitFrame=requestAnimationFrame(orbitTick);
}
function startOrbit(){if(!orbitFrame&&orbitVisible&&!document.hidden&&!orbitMotion.matches)orbitFrame=requestAnimationFrame(orbitTick)}
new ResizeObserver(measureOrbit).observe(atom);
new IntersectionObserver(entries=>{orbitVisible=entries[0].isIntersecting;startOrbit()}).observe(atom);
document.addEventListener('visibilitychange',startOrbit);
orbitMotion.addEventListener('change',()=>{drawOrbit();startOrbit()});
measureOrbit();

// Elements remain visible if JavaScript or IntersectionObserver is unavailable.
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('reveal-pending');entry.target.classList.add('reveal-visible');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -30px 0px'});
  const targets=document.querySelectorAll('.hero h1,.hero-tenure,.hero-inner>p,.hero-actions,.channel-pills,.trust h2,.logo-window,main .section-head,.results-carousel,.service-carousel,.infra-grid,.tech-layout,.team-carousel,.team-disclaimer,.contact-layout>div,.contact-layout>form,.footer-grid>div');
  targets.forEach(element=>{element.classList.add('scroll-reveal','reveal-pending');observer.observe(element)});
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{if(event.matches){observer.disconnect();targets.forEach(element=>element.classList.remove('reveal-pending'))}});
}

// Client-requested fictional case narratives for this private design proposal.
// Replace with validated client results and permissions before public release.
const caseStudies = {
  "support": {
    "title": "Resolver consultas con menos pasos",
    "challenge": "Una persona vuelve a llamar porque su consulta sigue abierta y tiene que explicar el problema desde el principio.",
    "solution": "El ejecutivo registra el motivo, asigna un responsable y consulta el historial en el siguiente contacto.",
    "result": "Comparar el tiempo medio de resolución y los contactos repetidos antes y después del cambio."
  },
  "sales": {
    "title": "Dar continuidad a cada oportunidad",
    "challenge": "Una persona pide información, pero su consulta queda sin respuesta cuando cambia el turno.",
    "solution": "El equipo registra la próxima acción, acuerda cuándo volver a llamar y da seguimiento a cada oportunidad.",
    "result": "Medir cuántos prospectos completan el proceso sobre el total atendido en cada período."
  },
  "capacity": {
    "title": "Atender los picos de demanda",
    "challenge": "A ciertas horas aumenta la cola y algunas personas cuelgan antes de hablar con un ejecutivo.",
    "solution": "La supervisión revisa la demanda por franja horaria y ajusta turnos, prioridades y distribución de llamadas.",
    "result": "Comparar la proporción de llamadas abandonadas y la espera media en franjas equivalentes."
  }
};
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-case]');
  if (!trigger) return;
  const study = caseStudies[trigger.dataset.case];
  document.querySelector('#case-title').textContent = study.title;
  const content = document.querySelector('#case-content');
  content.replaceChildren();
  for (const [label, copy] of [['Desafío',study.challenge], ['Solución propuesta',study.solution], ['Resultados a evaluar',study.result]]) {
    const heading = document.createElement('h3');
    const paragraph = document.createElement('p');
    heading.textContent = label;
    paragraph.textContent = copy;
    content.append(heading, paragraph);
  }
  document.querySelector('#case-dialog').showModal();
});
document.querySelector('#case-contact').addEventListener('click', () => {
  document.querySelector('#case-dialog').close();
  openContact();
});
