const exercises = [...document.querySelectorAll('.exercise')];
const completedCount = document.querySelector('#completedCount');
const focusRing = document.querySelector('.focus-ring');
const focusMessage = document.querySelector('#focusMessage');
const toast = document.querySelector('#toast');
const timerDialog = document.querySelector('#timerDialog');
const timerValue = document.querySelector('#timerValue');
const timerStart = document.querySelector('#timerStart');
const soundToggle = document.querySelector('#soundToggle');

let timerSeconds = 90;
let timerRemaining = 90;
let timerInterval;
let soundEnabled = false;

const messages = [
  'Begin with control. Leave two clean reps in reserve.',
  'Good start. Keep every rep moving on the same path.',
  'You’re warm now. Stay patient between hard sets.',
  'Halfway through. Own the tempo, don’t chase it.',
  'The hard work starts here. Keep your form honest.',
  'One movement left. Finish without rushing.',
  'Session complete. Recover well and come back stronger.'
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function updateProgress() {
  const complete = exercises.filter((exercise) => exercise.classList.contains('complete')).length;
  completedCount.textContent = complete;
  focusRing.style.setProperty('--progress', `${complete * 60}deg`);
  focusMessage.textContent = messages[complete];
  if (complete === exercises.length) showToast('Session complete. Strong work.');
}

exercises.forEach((exercise) => {
  const button = exercise.querySelector('.check-button');
  const toggle = () => {
    exercise.classList.toggle('complete');
    exercise.classList.remove('active');
    const next = exercises.find((item) => !item.classList.contains('complete'));
    if (next) next.classList.add('active');
    updateProgress();
  };
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggle();
  });
  exercise.addEventListener('click', (event) => {
    if (event.target !== button) {
      exercises.forEach((item) => item.classList.remove('active'));
      exercise.classList.add('active');
    }
  });
  exercise.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  });
});

function setCurrentDate() {
  const now = new Date();
  document.querySelector('#currentDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  }).toUpperCase();
  document.querySelector('#dayLabel').textContent = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  const firstDay = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil((((now - firstDay) / 86400000) + firstDay.getDay() + 1) / 7);
  document.querySelector('#weekNumber').textContent = String(week).padStart(2, '0');

  const monday = new Date(now);
  const dayOffset = now.getDay() === 0 ? -6 : 1 - now.getDay();
  monday.setDate(now.getDate() + dayOffset);
  const labels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const container = document.querySelector('#weekDays');
  labels.forEach((label, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const isCurrent = date.toDateString() === now.toDateString();
    const isComplete = date < now && date.getDay() !== 0;
    const item = document.createElement('div');
    item.className = `day${isCurrent ? ' current' : ''}${isComplete ? ' complete' : ''}`;
    item.innerHTML = `<span>${label}</span><b>${date.getDate()}</b>`;
    container.appendChild(item);
  });

  const trainingDaysPassed = [...container.children].filter((day) => day.classList.contains('complete')).length;
  const completed = Math.min(trainingDaysPassed, 5);
  document.querySelector('#weekProgressText').textContent = `${completed} / 5`;
  document.querySelector('#weekProgressBar').style.width = `${completed * 20}%`;
}

document.querySelector('#startWorkout').addEventListener('click', () => {
  document.querySelector('#program').scrollIntoView({ behavior: 'smooth' });
  showToast('Workout started. Let’s work.');
});

document.querySelector('#openTimer').addEventListener('click', () => timerDialog.showModal());
document.querySelector('#closeTimer').addEventListener('click', () => timerDialog.close());
timerDialog.addEventListener('click', (event) => {
  if (event.target === timerDialog) timerDialog.close();
});

function renderTime() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  timerValue.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

document.querySelectorAll('.timer-presets button').forEach((button) => {
  button.addEventListener('click', () => {
    window.clearInterval(timerInterval);
    timerInterval = undefined;
    timerStart.textContent = 'Start timer';
    document.querySelectorAll('.timer-presets button').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    timerSeconds = Number(button.dataset.seconds);
    timerRemaining = timerSeconds;
    renderTime();
  });
});

timerStart.addEventListener('click', () => {
  if (timerInterval) {
    window.clearInterval(timerInterval);
    timerInterval = undefined;
    timerStart.textContent = 'Resume timer';
    return;
  }
  if (timerRemaining === 0) timerRemaining = timerSeconds;
  timerStart.textContent = 'Pause timer';
  timerInterval = window.setInterval(() => {
    timerRemaining -= 1;
    renderTime();
    if (timerRemaining <= 0) {
      window.clearInterval(timerInterval);
      timerInterval = undefined;
      timerStart.textContent = 'Restart timer';
      showToast('Rest over. Your next set is ready.');
      if (soundEnabled) {
        const context = new AudioContext();
        const oscillator = context.createOscillator();
        oscillator.connect(context.destination);
        oscillator.frequency.value = 660;
        oscillator.start();
        oscillator.stop(context.currentTime + 0.16);
      }
    }
  }, 1000);
});

soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  soundToggle.setAttribute('aria-label', `Turn workout sounds ${soundEnabled ? 'off' : 'on'}`);
  showToast(`Workout sounds ${soundEnabled ? 'on' : 'off'}.`);
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.mobile-nav a')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }
  });
}, { rootMargin: '-40% 0px -50%' });
sections.forEach((section) => observer.observe(section));

setCurrentDate();
