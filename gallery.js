(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const frame = get('frame');
  const gallery = get('gallery');
  const dialog = get('viewer');
  const expand = get('enlarge');
  const large = get('full');
  const captions = [
    ['sonar', 'Active sonar', frame.alt],
    ['aster', 'Aster wreck', 'Kestrel’s floodlights pick out the broken red hull of Aster in dark blue water.'],
    ['winch', 'Black box', 'An orange flight recorder hangs on the winch cable as a contact warning flashes.'],
    ['impact', 'Hull impact', 'Red emergency lights illuminate a cracked viewport and tripped breakers.']
  ];
  let current = 0;
  let selected = 0;
  let pending = 0;
  const pad = n => String(n).padStart(2, '0');
  const updateViewer = () => {
    large.src = frame.src;
    large.alt = frame.alt;
    get('fulltext').textContent = pad(current + 1) + ' / ' + pad(captions.length) + ' · ' + captions[current][1];
  };
  function step(by) {
    selected = (selected + by + captions.length) % captions.length;
    const index = selected;
    const ticket = ++pending;
    const [key, label, alt] = captions[index];
    const image = new Image();
    const busy = dialog.open ? get('fulltext') : get('scene');
    busy.textContent = 'Loading…';
    image.onload = () => {
      if (ticket !== pending) return;
      current = index;
      frame.src = image.src;
      expand.href = image.src;
      frame.alt = alt;
      get('number').textContent = pad(index + 1);
      get('scene').textContent = label;
      if (dialog.open) updateViewer();
    };
    image.onerror = () => {
      if (ticket !== pending) return;
      selected = current;
      busy.textContent = 'Try again';
    };
    image.src = 'images/' + key + '.png';
  }
  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  gallery.querySelector('.controls').hidden = false;
  if (typeof dialog.showModal === 'function') {
    expand.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      updateViewer();
      dialog.showModal();
    });
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  for (const panel of [gallery,dialog]) {
    panel.addEventListener('keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        step(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }
})();
