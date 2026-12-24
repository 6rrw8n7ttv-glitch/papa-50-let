import { invitation } from './invitation.js';

document.querySelectorAll('[data-fill]').forEach((node) => {
  const value = invitation[node.dataset.fill];
  if (value !== undefined && value !== null && value !== '') node.textContent = value;
});
const mapLink = document.querySelector('#map-link');
mapLink.href = invitation.mapUrl;
mapLink.hidden = !invitation.mapUrl || invitation.mapUrl === '#';
const phoneLink = document.querySelector('#phone-link');
phoneLink.href = invitation.phoneHref ? `tel:${invitation.phoneHref}` : '#';
phoneLink.hidden = !invitation.phone;
document.querySelector('.cover-age').setAttribute('aria-label', `${invitation.age} лет`);
const venueImage = document.querySelector('#venue-image');
if (invitation.venueImageUrl) venueImage.src = invitation.venueImageUrl;
else document.querySelector('#venue-photo').hidden = true;

const calendar = document.querySelector('#calendar');
const weekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
const eventYear = invitation.eventDate.getUTCFullYear();
const eventMonth = invitation.eventDate.getUTCMonth();
const eventDay = invitation.eventDate.getUTCDate();
const firstDay = (new Date(Date.UTC(eventYear, eventMonth, 1)).getUTCDay() + 6) % 7;
const daysInMonth = new Date(Date.UTC(eventYear, eventMonth + 1, 0)).getUTCDate();
const gridCells = Array.from({ length: firstDay }, () => '<span class="calendar-empty"></span>');
for (let day = 1; day <= daysInMonth; day += 1) {
  const highlighted = day === eventDay;
  gridCells.push(`<span class="calendar-day${highlighted ? ' is-highlighted' : ''}"${highlighted ? ` aria-label="${eventDay} ${invitation.monthLabel}, день юбилея"` : ''}>${day}</span>`);
}
calendar.innerHTML = `<h2 class="calendar-month">${invitation.monthLabel}</h2><div class="weekdays">${weekdays.map((day) => `<span>${day}</span>`).join('')}</div><div class="calendar-grid">${gridCells.join('')}</div>`;

const countdown = document.querySelector('#countdown');
const units = Object.fromEntries([...countdown.querySelectorAll('[data-unit]')].map((el) => [el.dataset.unit, el]));
const pad = (value) => String(value).padStart(2, '0');
function updateCountdown() {
  const remaining = invitation.eventDate.getTime() - Date.now();
  if (remaining <= 0) {
    countdown.innerHTML = '<p class="countdown-now">Сегодня праздник!</p>';
    if (timer) clearInterval(timer);
    return;
  }
  const totalSeconds = Math.floor(remaining / 1000);
  units.days.textContent = String(Math.floor(totalSeconds / 86400));
  units.hours.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
  units.minutes.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  units.seconds.textContent = pad(totalSeconds % 60);
}
let timer;
updateCountdown();
timer = setInterval(updateCountdown, 1000);

const stars = document.querySelector('#stars');
let seed = 721;
const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
for (let i = 0; i < 88; i += 1) {
  const star = document.createElement('i');
  star.className = 'star';
  star.style.setProperty('--x', `${random() * 100}%`);
  star.style.setProperty('--y', `${random() * 100}%`);
  star.style.setProperty('--size', `${1 + random() * 2.5}px`);
  star.style.setProperty('--delay', `${random() * -8}s`);
  star.style.setProperty('--duration', `${4 + random() * 5}s`);
  stars.append(star);
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.welcome, .calendar-section, .venue-section, .contact-section, .farewell').forEach((section) => revealObserver.observe(section));

const musicToggle = document.querySelector('#music-toggle');
const backgroundMusic = document.querySelector('#background-music');
backgroundMusic.volume = 0.42;
function syncMusicToggle() {
  const playing = !backgroundMusic.paused;
  musicToggle.classList.toggle('is-playing', playing);
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.setAttribute('aria-label', playing ? 'Выключить фоновую музыку' : 'Включить фоновую музыку');
}
async function startBackgroundMusic() {
  try {
    await backgroundMusic.play();
    syncMusicToggle();
    return true;
  } catch {
    syncMusicToggle();
    return false;
  }
}
musicToggle.addEventListener('click', async () => {
  if (backgroundMusic.paused) {
    await startBackgroundMusic();
  } else {
    backgroundMusic.pause();
  }
  syncMusicToggle();
});
backgroundMusic.addEventListener('play', syncMusicToggle);
backgroundMusic.addEventListener('pause', syncMusicToggle);
if (invitation.autoplayMusic) {
  startBackgroundMusic().then((started) => {
    if (started) return;
    const resumeOnFirstGesture = () => {
      document.removeEventListener('pointerdown', resumeOnFirstGesture, true);
      document.removeEventListener('keydown', resumeOnFirstGesture, true);
      if (backgroundMusic.paused) void startBackgroundMusic();
    };
    document.addEventListener('pointerdown', resumeOnFirstGesture, { capture: true });
    document.addEventListener('keydown', resumeOnFirstGesture, { capture: true });
  });
}

