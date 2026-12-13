const gallery = document.querySelector('#gallery');
const lightbox = document.querySelector('.lightbox');
const lightboxImage = document.querySelector('.lightbox__image');
const closeButton = document.querySelector('.lightbox__close');
const passwordGate = document.querySelector('#password-gate');
const passwordForm = document.querySelector('#password-form');
const passwordInput = document.querySelector('#site-password');
const passwordError = document.querySelector('#password-error');
const siteContent = document.querySelector('#site-content');
const passwordHash = 'f0e2570f4fb39f0a6fe61a349a1baedd5a9bc952cf05bccd271078561a49a34b';

async function loadGallery() {
  try {
    const response = await fetch('https://api.github.com/repos/flyhhgit/rotweinboys/contents/images?ref=main', {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (!response.ok) {
      throw new Error(`Bildliste konnte nicht geladen werden: ${response.status}`);
    }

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

async function verifyPassword(password) {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hash === passwordHash;
}

passwordForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  passwordError.textContent = '';

  try {
    if (!(await verifyPassword(passwordInput.value))) {
      passwordError.textContent = 'Das Passwort stimmt nicht.';
      passwordInput.select();
      return;
    }

    passwordGate.hidden = true;
    siteContent.hidden = false;
    loadGallery();
  } catch (error) {
    passwordError.textContent = 'Die Passwortabfrage ist gerade nicht verfügbar.';
    console.error(error);
  }
});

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
