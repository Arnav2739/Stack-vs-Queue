// ===== VANTA.JS GLOBE BACKGROUND =====
VANTA.GLOBE({
    el: "#vanta-bg",
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    minHeight: 200.00,
    minWidth: 200.00,
    scale: 1.00,
    scaleMobile: 1.00,
    color: 0xa78bfa,
    color2: 0x22d3ee,
    backgroundColor: 0x0a0a1a,
    size: 1.2,
    points: 10,
    maxDistance: 23,
    spacing: 18
});

// ===== Data =====
let stack = [];
let queue = [];
let stackOperations = 0;
let queueOperations = 0;

// ===== DOM References =====
const stackContainer = document.getElementById('stack');
const queueContainer = document.getElementById('queue');
const elementInput = document.getElementById('elementInput');
const stackEmpty = document.getElementById('stackEmpty');
const queueEmpty = document.getElementById('queueEmpty');

// ===== Toast Notification =====
function showToast(message, icon = 'circle-info') {
    const toast = document.getElementById('toast');
    toast.innerHTML = `<i class="fas fa-${icon}" style="margin-right:8px;"></i>${message}`;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ===== Stat Flash =====
function flashStat(id) {
    const el = document.getElementById(id);
    el.classList.remove('flash');
    void el.offsetWidth; // force reflow
    el.classList.add('flash');
}

// ===== Placeholders =====
function updatePlaceholders() {
    stackEmpty.classList.toggle('hidden', stack.length > 0);
    queueEmpty.classList.toggle('hidden', queue.length > 0);
}

// ===== Top/Front Indicators =====
function updateIndicators() {
    // Stack: mark last child (visual top) with is-top
    stackContainer.querySelectorAll('.element').forEach(el => el.classList.remove('is-top'));
    const stackEls = stackContainer.querySelectorAll('.element');
    if (stackEls.length > 0) stackEls[stackEls.length - 1].classList.add('is-top');

    // Queue: mark first element with is-front
    queueContainer.querySelectorAll('.element').forEach(el => el.classList.remove('is-front'));
    const queueEls = queueContainer.querySelectorAll('.element');
    if (queueEls.length > 0) queueEls[0].classList.add('is-front');
}

// ===== Handle Enter Key =====
function handleEnter(event) {
    if (event.key === 'Enter') addElement();
}

// ===== ADD ELEMENT =====
function addElement() {
    const value = elementInput.value.trim();
    if (value === '') {
        elementInput.focus();
        return;
    }

    stack.push(value);
    queue.push(value);
    stackOperations++;
    queueOperations++;

    // Stack DOM
    const stackEl = createElementNode(value, 'anim-stack-in');
    stackContainer.appendChild(stackEl);

    // Queue DOM
    const queueEl = createElementNode(value, 'anim-queue-in');
    queueContainer.appendChild(queueEl);

    updatePlaceholders();
    updateIndicators();
    updateStats();
    showToast(`Inserted "${value}"`, 'plus');

    elementInput.value = '';
    elementInput.focus();
}

function createElementNode(value, animClass) {
    const div = document.createElement('div');
    div.className = `element ${animClass}`;
    div.textContent = value;

    // Remove animation class after it completes
    div.addEventListener('animationend', () => {
        div.classList.remove(animClass);
    }, { once: true });

    return div;
}

// ===== POP STACK =====
function popStack() {
    if (stack.length === 0) {
        shakePanel('stackPanel');
        showToast('Stack is empty!', 'exclamation-triangle');
        return;
    }

    const value = stack.pop();
    stackOperations++;

    const els = stackContainer.querySelectorAll('.element');
    const target = els[els.length - 1]; // last child = visual top

    if (target) {
        target.classList.add('anim-stack-out');
        target.addEventListener('animationend', () => {
            target.remove();
            updatePlaceholders();
            updateIndicators();
        }, { once: true });
    }

    document.getElementById('stackResult').textContent = value;
    flashStat('stackResult');
    updateStats();
    showToast(`Popped "${value}"`, 'arrow-up');
}

// ===== PEEK STACK =====
function peekStack() {
    if (stack.length === 0) {
        shakePanel('stackPanel');
        showToast('Stack is empty!', 'exclamation-triangle');
        return;
    }

    const top = stack[stack.length - 1];
    document.getElementById('stackResult').textContent = top;
    flashStat('stackResult');

    // Highlight animation
    const els = stackContainer.querySelectorAll('.element');
    const target = els[els.length - 1];
    if (target) {
        target.classList.add('anim-peek');
        target.addEventListener('animationend', () => {
            target.classList.remove('anim-peek');
        }, { once: true });
    }

    showToast(`Top is "${top}"`, 'eye');
}

// ===== DEQUEUE =====
function dequeueQueue() {
    if (queue.length === 0) {
        shakePanel('queuePanel');
        showToast('Queue is empty!', 'exclamation-triangle');
        return;
    }

    const value = queue.shift();
    queueOperations++;

    const els = queueContainer.querySelectorAll('.element');
    const target = els[0]; // first element = front

    if (target) {
        target.classList.add('anim-queue-out');
        target.addEventListener('animationend', () => {
            target.remove();
            updatePlaceholders();
            updateIndicators();
        }, { once: true });
    }

    document.getElementById('queueResult').textContent = value;
    flashStat('queueResult');
    updateStats();
    showToast(`Dequeued "${value}"`, 'arrow-right');
}

// ===== FRONT QUEUE =====
function frontQueue() {
    if (queue.length === 0) {
        shakePanel('queuePanel');
        showToast('Queue is empty!', 'exclamation-triangle');
        return;
    }

    const front = queue[0];
    document.getElementById('queueResult').textContent = front;
    flashStat('queueResult');

    const els = queueContainer.querySelectorAll('.element');
    const target = els[0];
    if (target) {
        target.classList.add('anim-peek');
        target.addEventListener('animationend', () => {
            target.classList.remove('anim-peek');
        }, { once: true });
    }

    showToast(`Front is "${front}"`, 'eye');
}

// ===== CLEAR ALL =====
function clearAll() {
    if (stack.length === 0 && queue.length === 0) {
        showToast('Already empty!', 'circle-check');
        return;
    }

    stack = [];
    queue = [];
    stackOperations = 0;
    queueOperations = 0;

    const allElements = document.querySelectorAll('.element');
    let delay = 0;
    allElements.forEach((el) => {
        setTimeout(() => {
            el.classList.add('anim-fade-out');
            el.addEventListener('animationend', () => el.remove(), { once: true });
        }, delay);
        delay += 40; // stagger effect
    });

    setTimeout(() => {
        // Cleanup anything left
        stackContainer.querySelectorAll('.element').forEach(e => e.remove());
        queueContainer.querySelectorAll('.element').forEach(e => e.remove());
        updatePlaceholders();
        updateIndicators();
    }, delay + 400);

    document.getElementById('stackResult').textContent = '—';
    document.getElementById('queueResult').textContent = '—';
    updateStats();
    showToast('All cleared!', 'rotate-left');
}

// ===== PANEL SHAKE =====
function shakePanel(panelId) {
    const panel = document.getElementById(panelId);
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    panel.addEventListener('animationend', () => panel.classList.remove('shake'), { once: true });
}

// ===== UPDATE STATS =====
function updateStats() {
    document.getElementById('stackCount').textContent = stackOperations;
    document.getElementById('queueCount').textContent = queueOperations;
}

// ===== Init =====
updatePlaceholders();
