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

function sha256Fallback(message) {
  const constants = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const state = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bytes = Array.from(new TextEncoder().encode(message));
  const bitLength = bytes.length * 8;

  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  bytes.push(0, 0, 0, 0, (bitLength >>> 24) & 0xff, (bitLength >>> 16) & 0xff, (bitLength >>> 8) & 0xff, bitLength & 0xff);

  const rotateRight = (value, amount) => (value >>> amount) | (value << (32 - amount));

  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = new Uint32Array(64);
    for (let index = 0; index < 16; index += 1) {
      const start = offset + index * 4;
      words[index] = (bytes[start] << 24) | (bytes[start + 1] << 16) | (bytes[start + 2] << 8) | bytes[start + 3];
    }
    for (let index = 16; index < 64; index += 1) {
      const x = words[index - 15];
      const y = words[index - 2];
      const sigma0 = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
      const sigma1 = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
      words[index] = (words[index - 16] + sigma0 + words[index - 7] + sigma1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = state;
    for (let index = 0; index < 64; index += 1) {
      const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choice = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + choice + constants[index] + words[index]) >>> 0;
      const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + majority) >>> 0;
      [a, b, c, d, e, f, g, h] = [
        (temp1 + temp2) >>> 0, a, b, c, (d + temp1) >>> 0, e, f, g,
      ];
    }

    state[0] = (state[0] + a) >>> 0;
    state[1] = (state[1] + b) >>> 0;
    state[2] = (state[2] + c) >>> 0;
    state[3] = (state[3] + d) >>> 0;
    state[4] = (state[4] + e) >>> 0;
    state[5] = (state[5] + f) >>> 0;
    state[6] = (state[6] + g) >>> 0;
    state[7] = (state[7] + h) >>> 0;
  }

  return state.map((word) => word.toString(16).padStart(8, '0')).join('');
}

async function verifyPassword(password) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    return hash === passwordHash;
  }

  return sha256Fallback(password) === passwordHash;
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
