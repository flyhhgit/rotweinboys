const gallery = document.querySelector('#gallery');
const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox__image');
const closeButton = document.querySelector('.lightbox__close');
const passwordGate = document.querySelector('#password-gate');
const passwordForm = document.querySelector('#password-form');
const passwordInput = document.querySelector('#site-password');
const passwordError = document.querySelector('#password-error');
const siteContent = document.querySelector('#site-content');

async function loadGallery() {
  try {
    const response = await fetch('https://api.github.com/repos/flyhhgit/rotweinboys/contents/images?ref=main', {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (!response.ok) throw new Error(`Bildliste konnte nicht geladen werden: ${response.status}`);

    const files = await response.json();
    const images = files
      .filter((file) => file.type === 'file' && /\.(avif|gif|jpe?g|png|webp)$/i.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name));

    gallery.replaceChildren();

    if (images.length === 0) {
      const message = document.createElement('p');
      message.textContent = 'Noch keine Bilder vorhanden.';
      gallery.append(message);
      return;
    }

    images.forEach((file, index) => {
      const figure = document.createElement('figure');
      figure.className = 'moment';

      const button = document.createElement('button');
      button.className = 'moment__button';
      button.type = 'button';
      button.setAttribute('aria-label', `Moment ${index + 1} vergrößern`);

      const image = document.createElement('img');
      image.src = `images/${encodeURIComponent(file.name)}`;
      image.alt = `Moment ${index + 1} von Rotweinboys`;
      image.loading = index === 0 ? 'eager' : 'lazy';

      button.append(image);
      figure.append(button);
      gallery.append(figure);
    });
  } catch (error) {
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent = 'Die Bilder konnten gerade nicht geladen werden. Bitte lade die Seite später erneut.';
    gallery.replaceChildren(message);
    console.error(error);
  }
}

function unlockSite() {
  passwordGate.hidden = true;
  siteContent.hidden = false;
  document.body.classList.add('unlocked');
  loadGallery();
}

passwordForm.addEventListener('submit', (event) => {
  event.preventDefault();
  passwordError.textContent = '';

  if (passwordInput.value !== 'miaumiau') {
    passwordError.textContent = 'Das Passwort stimmt nicht.';
    passwordInput.select();
    return;
  }

  try {
    sessionStorage.setItem('rotweinboys-unlocked', 'yes');
  } catch (_) {}

  unlockSite();
});

try {
  if (sessionStorage.getItem('rotweinboys-unlocked') === 'yes') unlockSite();
} catch (_) {}

gallery.addEventListener('click', (event) => {
  const button = event.target.closest('.moment__button');
  if (!button) return;

  const image = button.querySelector('img');
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightbox.showModal();
});

closeButton.addEventListener('click', () => lightbox.close());

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

document.querySelector('#year').textContent = new Date().getFullYear();
