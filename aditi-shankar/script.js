'use strict';

const navigation = document.getElementById('main-nav');
const menuButton = document.querySelector('.menu-toggle');
const mobileNavigation = window.matchMedia('(max-width: 600px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close the navigation menu' : 'Open the navigation menu');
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
const knob = document.getElementById('tv-knob');
const initialScreenDescription = television.alt;
let station = 0;
let tuneTimer;
let dialAngle = 0;

function changeChannel() {
  station = (station + 1) % channels.length;
  const channel = channels[station];
  dialAngle += 60;
  stage.style.setProperty('--dial-turn', dialAngle + 'deg');
  stage.dataset.channel = String(station);
  screen.hidden = station === 0;
  television.alt = station === 0 ? initialScreenDescription : '';
  if (channel.target) {
    screen.href = '#' + channel.target;
    screen.setAttribute('aria-label', 'Read the case study for ' + channel.title);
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
}
for (const button of [knob, tune]) {
  button.hidden = false;
  button.addEventListener('click', changeChannel);
}

function openDestination(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (target?.id === 'portfolio') document.getElementById('drive-preview').open = true;
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openDestination(link.hash);
});
document.querySelectorAll('.case-notes, .drive-preview').forEach(details => {
  const label = details.querySelector('summary > span');
  const closedText = label.textContent;
  const openText = details.classList.contains('case-notes') ? 'Close the case study' : 'Hide the folder preview';
  details.addEventListener('toggle', () => {
    label.textContent = details.open ? openText : closedText;
  });
});
window.addEventListener('hashchange', () => openDestination(window.location.hash));
openDestination(window.location.hash);

function isPlainClick(event) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

const dialog = document.getElementById('media-dialog');
const mediaScreen = document.getElementById('media-screen');
const mediaTitle = document.getElementById('media-title');
const originalLink = document.getElementById('media-original');
let mediaLauncher;

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.media-action').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      mediaLauncher = link;
      mediaTitle.textContent = link.dataset.mediaTitle;
      originalLink.href = link.href;
      const frame = document.createElement('iframe');
      frame.title = link.dataset.mediaTitle;
      frame.src = new URL('preview', link.href).href;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      if (link.dataset.mediaKind === 'film') frame.allow = 'autoplay; fullscreen';
      mediaScreen.replaceChildren(frame);
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    mediaScreen.replaceChildren();
    mediaLauncher?.focus({ preventScroll: true });
  });
}

const choices = document.querySelectorAll('.collection-choice');
const collectionName = document.getElementById('collection-name');
const openCollection = document.getElementById('open-collection');
const folderDetails = document.getElementById('drive-preview');
const folderFrame = document.getElementById('collection-preview');

choices.forEach(choice => {
  choice.setAttribute('aria-controls', folderDetails.id);
  choice.addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (!choice.hasAttribute('aria-current')) {
      choices.forEach(link => link.removeAttribute('aria-current'));
      choice.setAttribute('aria-current', 'true');
      const folderName = choice.dataset.name;
      const folderId = new URL(choice.href).pathname.split('/').pop();
      collectionName.textContent = folderName;
      openCollection.href = choice.href;
      folderFrame.title = folderName + ' on Google Drive';
      folderFrame.src = 'https://drive.google.com/embeddedfolderview?id=' + encodeURIComponent(folderId) + '#list';
    }
    folderDetails.open = true;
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
  control.setAttribute('aria-label', paused ? 'Resume the scrolling text' : 'Pause the scrolling text');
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
