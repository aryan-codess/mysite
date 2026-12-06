'use strict';

const navigation = document.getElementById('main-nav');
const menuButton = document.querySelector('.menu-toggle');
const mobileNavigation = window.matchMedia('(max-width: 600px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('expanded', open);
}
function syncMenu() {
  setMenu(false);
  menuButton.hidden = !mobileNavigation.matches;
}
syncMenu();
mobileNavigation.addEventListener('change', syncMenu);
document.querySelector('.nav-row').classList.add('can-toggle');
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!mobileNavigation.matches || menuButton.contains(event.target)) return;
  if (!navigation.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

const channels = [
  { name: 'The hook' },
  { name: 'Fevicol MR', brand: 'Fevicol MR', headline: 'The eighth\nvow.', target: 'fevicol-notes', title: 'The Aathva Vachan' },
  { name: 'JCS Academy', brand: 'JCS Academy', headline: 'Press\nplay.', target: 'jcs-notes', title: 'JCS Academy' }
];
const stage = document.getElementById('stage');
const television = document.getElementById('tv-image');
const screen = document.getElementById('screen-overlay');
const channelName = document.getElementById('channel-name');
const channelNumber = document.getElementById('channel-number');
const tune = document.getElementById('tune');
let station = 0;
let tuneTimer;

tune.hidden = false;
tune.addEventListener('click', () => {
  station = (station + 1) % channels.length;
  const channel = channels[station];
  stage.dataset.channel = String(station);
  screen.hidden = station === 0;
  television.alt = station === 0 ? 'An orange retro television broadcasting a black-and-white pop-art mouth.' : '';
  if (channel.target) {
    screen.href = '#' + channel.target;
    screen.setAttribute('aria-label', 'Read case study: ' + channel.title);
    document.getElementById('screen-brand').textContent = channel.brand;
    document.getElementById('screen-line').textContent = channel.headline;
  }
  channelName.textContent = channel.name;
  channelNumber.textContent = 'CH ' + String(station + 1).padStart(2, '0');
  stage.classList.remove('tuning');
  void stage.offsetWidth;
  stage.classList.add('tuning');
  clearTimeout(tuneTimer);
  tuneTimer = setTimeout(() => stage.classList.remove('tuning'), 300);
});

function openDestination(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (target?.id === 'portfolio') document.getElementById('drive-preview').open = true;
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openDestination(link.hash);
});
window.addEventListener('hashchange', () => openDestination(window.location.hash));
openDestination(window.location.hash);

document.querySelectorAll('.case-notes, .drive-preview').forEach(details => {
  const label = details.querySelector('summary > span');
  const closedText = label.textContent;
  details.addEventListener('toggle', () => {
    const openText = details.classList.contains('case-notes') ? 'Close case study' : 'Hide folder preview';
    label.textContent = details.open ? openText : closedText;
  });
});

const track = document.getElementById('ticker-track');
const group = track.firstElementChild;
const control = document.getElementById('ticker-control');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduceMotion.matches;

function sizeTicker() {
  const itemWidth = group.getBoundingClientRect().width;
  if (!itemWidth) return;
  const groupsNeeded = Math.ceil(track.parentElement.clientWidth / itemWidth) + 1;
  while (track.children.length < groupsNeeded) track.append(group.cloneNode(true));
  while (track.children.length > groupsNeeded) track.lastElementChild.remove();
  track.style.setProperty('--ticker-width', itemWidth + 'px');
}

function updateMotion() {
  track.classList.toggle('is-paused', paused);
  track.classList.toggle('motion-enabled', !paused);
  control.classList.toggle('is-play', paused);
  control.setAttribute('aria-label', paused ? 'Play moving text' : 'Pause moving text');
}
control.addEventListener('click', () => { paused = !paused; updateMotion(); });
reduceMotion.addEventListener('change', event => { paused = event.matches; updateMotion(); });
control.hidden = false;
sizeTicker();
track.classList.add('is-animated');
updateMotion();
if ('ResizeObserver' in window) new ResizeObserver(sizeTicker).observe(track.parentElement);
else window.addEventListener('resize', sizeTicker);
document.fonts?.ready.then(sizeTicker);
