const screen = document.getElementById('screen');
const historyEl = document.getElementById('history');
const SYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let current = '0';
let previous = null;
let operator = null;
let overwrite = true;

function fmt(str) {
  if (str === 'Error') return str;
  const [i, d] = str.split('.');
  const neg = i.startsWith('-');
  const int = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + int + (d !== undefined ? '.' + d : '');
}

function clean(n) {
  if (!isFinite(n)) return 'Error';
  return String(parseFloat(n.toPrecision(12)));
}

function render() {
  screen.textContent = fmt(current);
  const len = screen.textContent.length;
  screen.style.fontSize = len > 12 ? '1.75rem' : len > 9 ? '2.5rem' : '3rem';
  historyEl.textContent = operator ? fmt(previous) + ' ' + SYM[operator] : '';
  document.querySelectorAll('[data-op]').forEach(b =>
    b.classList.toggle('active', b.dataset.op === operator && overwrite));
}

function compute(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  if (op === '+') return clean(a + b);
  if (op === '-') return clean(a - b);
  if (op === '*') return clean(a * b);
  if (op === '/') return b === 0 ? 'Error' : clean(a / b);
  return String(b);
}

function inputNum(n) {
  if (current === 'Error') reset();
  if (overwrite) { current = n; overwrite = false; }
  else if (current.replace(/[-.]/g, '').length < 15) current = current === '0' ? n : current + n;
  render();
}

function inputDot() {
  if (current === 'Error') reset();
  if (overwrite) { current = '0.'; overwrite = false; }
  else if (!current.includes('.')) current += '.';
  render();
}

function setOp(op) {
  if (current === 'Error') return;
  if (operator && !overwrite) current = compute(previous, current, operator);
  previous = current;
  operator = op;
  overwrite = true;
  render();
}

function equals() {
  if (!operator || current === 'Error') return;
  current = compute(previous, current, operator);
  operator = null;
  previous = null;
  overwrite = true;
  render();
}

function reset() {
  current = '0';
  previous = null;
  operator = null;
  overwrite = true;
  render();
}

function back() {
  if (overwrite || current === 'Error') return;
  current = current.length > 1 && !(current.length === 2 && current[0] === '-')
    ? current.slice(0, -1)
    : '0';
  if (current === '0') overwrite = true;
  render();
}

function sign() {
  if (current === '0' || current === 'Error') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  render();
}

function percent() {
  if (current === 'Error') return;
  current = clean(parseFloat(current) / 100);
  overwrite = true;
  render();
}

const actions = { clear: reset, back, sign, percent, dot: inputDot, equals };

document.getElementById('keys').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.num) inputNum(b.dataset.num);
  else if (b.dataset.op) setOp(b.dataset.op);
  else if (b.dataset.action) actions[b.dataset.action]();
});

document.addEventListener('keydown', e => {
  if (/^\d$/.test(e.key)) inputNum(e.key);
  else if ('+-*/'.includes(e.key)) { e.preventDefault(); setOp(e.key); }
  else if (e.key === '.') inputDot();
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
  else if (e.key === 'Backspace') back();
  else if (e.key === 'Escape') reset();
  else if (e.key === '%') percent();
});

render();
