import { invitation } from './invitation.js';

document.querySelectorAll('[data-fill]').forEach((node) => {
  const value = invitation[node.dataset.fill];
  if (value) node.textContent = value;
});
document.querySelector('#map-link').href = invitation.mapUrl;
document.querySelector('#phone-link').href = `tel:${invitation.phoneHref}`;

const calendar = document.querySelector('#calendar');
const weekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
const firstDay = (new Date(2027, 0, 1).getDay() + 6) % 7;
const daysInMonth = new Date(2027, 1, 0).getDate();
const gridCells = Array.from({ length: firstDay }, () => '<span class="calendar-empty"></span>');
for (let day = 1; day <= daysInMonth; day += 1) {
  gridCells.push(`<span class="calendar-day${day === 4 ? ' is-highlighted' : ''}"${day === 4 ? ' aria-label="4 января, день юбилея"' : ''}>${day}</span>`);
}
calendar.innerHTML = `<h2 class="calendar-month">Январь</h2><div class="weekdays">${weekdays.map((day) => `<span>${day}</span>`).join('')}</div><div class="calendar-grid">${gridCells.join('')}</div>`;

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

