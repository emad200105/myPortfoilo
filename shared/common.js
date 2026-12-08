// Content and small widgets used by both portfolios.
window.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PROFILE_LINKS = [
  ['Google Scholar', 'https://scholar.google.com/citations?user=Od_BTzMAAAAJ&hl=en'],
  ['GitHub', 'https://github.com/emad200105'],
  ['LinkedIn', 'https://www.linkedin.com/in/hasnatemad175/'],
];

// Real replies, copied from results/gemma4-e4b_20261103-1331.csv in the Nirbhor repo.
const NIRBHOR_LOG = [
  {
    question: 'Branch gulo kon din kon shomoy khola thake?',
    answer:
      'Branches Sunday theke Thursday, 10:00 AM theke 4:00 PM khola thake. Friday, Saturday ebong government holiday e tara closed thake.',
    seconds: 1.83,
  },
  {
    question: 'ক্রেডিট কার্ডের বিল কবে দিতে হয়?',
    answer:
      'আপনার স্টেটমেন্ট প্রতি মাসের ৫ তারিখে তৈরি হয় এবং একই মাসের ২৫ তারিখের মধ্যে পেমেন্ট দিতে হয়।',
    seconds: 1.33,
  },
  {
    question: 'What is the late payment fee on a credit card?',
    answer: 'A flat late payment fee of BDT 500 applies if you miss the due date.',
    seconds: 0.6,
  },
  {
    question: 'Do you offer cryptocurrency trading accounts?',
    answer: "I'm sorry, I don't know the answer to that. Let me connect you to a person.",
    seconds: 0.2,
  },
];

// Percentage of characters Tesseract reads wrongly. From docs/RESULTS.md in the dewarping repo.
const OCR_RESULTS = {
  'All 332 pages': [63.0, 30.4, 28.6, 13.7],
  'Hardest 100': [77.0, 34.5, 29.8, 18.2],
};
const OCR_ROWS = ['Creased page, untouched', 'Same model without my loss', 'With my loss', 'Perfect flattening'];

// <div data-chat>: replays the logged answers at their real speed.
function setupChat(el) {
  el.innerHTML =
    '<div class="msgs" aria-live="polite"><p class="q"></p><p class="a"></p><p class="t"></p></div><div class="asks"></div>';
  const [question, answer, time] = el.querySelectorAll('p');
  const buttons = el.querySelector('.asks');
  let timer;

  function show(index, thinking) {
    const entry = NIRBHOR_LOG[index];
    clearTimeout(timer);
    question.textContent = entry.question;
    answer.textContent = thinking ? '…' : entry.answer;
    time.textContent = thinking ? 'Thinking' : `Answered in ${entry.seconds} seconds`;
    [...buttons.children].forEach((b, i) => b.setAttribute('aria-pressed', i === index));
    if (thinking) timer = setTimeout(() => show(index, false), entry.seconds * 1000);
  }

  NIRBHOR_LOG.forEach((entry, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = entry.question;
    button.onclick = () => show(i, true);
    buttons.append(button);
  });
  show(0, false);
}

// Each page animation is one image holding 24 frames, 6 across and 4 down.
const LAST_FRAME = 23;
function showFrame(el, frame) {
  const f = Math.max(0, Math.min(LAST_FRAME, Math.round(frame)));
  el.style.backgroundPosition = `${(f % 6) * 20}% ${(Math.floor(f / 6) * 100) / 3}%`;
}

// <div data-flatten>: the trained model flattening a page, with a slider.
function setupFlatten(el, image) {
  el.innerHTML =
    '<div class="page" role="img" aria-label="Page one of the dewarping paper, from bent to flat"></div>' +
    '<label><span>Bent</span><input type="range" min="0" max="23" value="0" aria-label="Flatten the page"><span>Flat</span></label>';
  const page = el.firstChild;
  const slider = el.querySelector('input');
  let animation;
  if (image) page.style.backgroundImage = `url(${image})`;

  const set = (frame) => {
    slider.value = frame;
    showFrame(page, frame);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now() + 500;
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - start) / 1800));
        set(Math.round(t * t * (3 - 2 * t) * LAST_FRAME));
        if (t < 1) animation = requestAnimationFrame(step);
      };
      animation = requestAnimationFrame(step);
    },
    { threshold: 0.5 },
  );
  slider.oninput = () => {
    observer.disconnect();
    cancelAnimationFrame(animation);
    showFrame(page, Number(slider.value));
  };
  if (reducedMotion) set(LAST_FRAME);
  else observer.observe(el);
}

// <div data-loss>: the same average error, once as a shift and once as a bend.
// In the paper's figure a 3 px bend scores 2.68, and the score grows in step with the error.
function setupLossDemo(el) {
  const figure = (name, label) =>
    `<figure><svg viewBox="0 0 200 200" role="img" aria-label="${label}"></svg><figcaption><b>${name}</b>` +
    '<span>Usual error <i></i></span><span>My loss <i class="mine"></i></span></figcaption></figure>';
  el.innerHTML =
    '<div class="pair">' +
    figure('Shifted', 'Text lines moved down but still straight') +
    figure('Bent', 'Text lines bent into arcs') +
    '</div><label><span>Add error</span><input type="range" min="0" max="6" step="0.1" value="3" aria-label="Error in pixels"></label>';
  const [shifted, bent] = el.querySelectorAll('svg');
  const values = el.querySelectorAll('i');
  const slider = el.querySelector('input');
  const lines = [36, 48, 60, 72, 84, 114, 126, 138, 150, 162];
  const boxes =
    '<rect class="box" x="24" y="26" width="152" height="68"/><rect class="box" x="24" y="104" width="152" height="68"/>';

  function draw() {
    const error = Number(slider.value);
    const move = error * 3.4; // exaggerated so it can be seen
    shifted.innerHTML = boxes + lines.map((y) => `<path d="M30 ${y + move}H170"/>`).join('');
    bent.innerHTML =
      boxes + lines.map((y) => `<path d="M30 ${y + move}Q100 ${y - move * 3} 170 ${y + move}"/>`).join('');
    values[0].textContent = values[2].textContent = error.toFixed(1);
    values[1].textContent = '0.0';
    values[3].textContent = ((error * 2.68) / 3).toFixed(1);
  }
  slider.oninput = draw;
  draw();
}

// <div data-results>: OCR error bars with a switch between test sets.
function setupResults(el) {
  const sets = Object.keys(OCR_RESULTS);
  el.innerHTML =
    '<div class="switch" role="group" aria-label="Test pages">' +
    sets.map((name) => `<button type="button">${name}</button>`).join('') +
    '</div>' +
    OCR_ROWS.map(
      (name, i) => `<div class="row${i === 2 ? ' mine' : ''}"><span>${name}</span><b></b><div><i></i></div></div>`,
    ).join('');
  const buttons = [...el.querySelectorAll('button')];
  const rows = [...el.querySelectorAll('.row')];

  function show(set) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.textContent === set));
    rows.forEach((row, i) => {
      row.querySelector('b').textContent = `${OCR_RESULTS[set][i].toFixed(1)}%`;
      row.querySelector('i').style.width = `${OCR_RESULTS[set][i] / 0.8}%`; // the bar is full at 80%
    });
  }
  buttons.forEach((b) => (b.onclick = () => show(b.textContent)));
  show(sets[0]);
}

// Fills in every widget and link inside an element.
function setupAll(root) {
  const each = (selector, setup) => root.querySelectorAll(selector).forEach((el) => setup(el));
  each('[data-chat]', setupChat);
  each('[data-flatten]', (el) => setupFlatten(el));
  each('[data-loss]', setupLossDemo);
  each('[data-results]', setupResults);
  each('[data-links]', (el) => {
    el.innerHTML = PROFILE_LINKS.map(([name, url]) => `<a href="${url}">${name}</a>`).join('');
  });
  // Point every CV link at the one chosen in config.js. A misspelled name keeps the research CV.
  const cv = window.CV_FILES[window.CV];
  if (cv) each('a[data-cv]', (a) => (a.href = cv));
  else console.warn(`config.js: there is no CV called "${window.CV}"`);
  each('a[href^="http"], a[href$=".pdf"]', (a) => {
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

document.addEventListener('DOMContentLoaded', () => setupAll(document));
