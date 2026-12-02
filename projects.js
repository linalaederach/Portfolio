document.querySelectorAll('.project-gallery').forEach((gallery) => {
  const track = gallery.querySelector('.project-track');
  const slides = track.querySelector('.project-slides');

  const copies = [];
  for (let index = 0; index < 2; index += 1) {
    const copy = slides.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    track.append(copy);
    copies.push(copy);
  }

  const description = slides.querySelector('.project-text[data-en]');
  if (description) {
    window.addEventListener('languagechange', () => {
      for (const copy of copies) {
        copy.querySelector('.project-text').textContent = description.textContent;
      }
    });
  }

  let cycleWidth = 0;
  let position = 0;
  let drag = null;

  function moveBy(distance) {
    if (!cycleWidth) return;

    position = ((position + distance) % cycleWidth + cycleWidth) % cycleWidth;
    gallery.scrollLeft = cycleWidth + position;
  }

  gallery.classList.add('is-looping');

  function measureCycle() {
    const progress = cycleWidth ? position / cycleWidth : 0;
    cycleWidth = slides.getBoundingClientRect().width;
    position = cycleWidth * progress;
    moveBy(0);
  }

  measureCycle();
  new ResizeObserver(measureCycle).observe(slides);

  gallery.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;

    if (event.pointerType === 'mouse') gallery.focus({ preventScroll: true });
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      horizontal: event.pointerType === 'mouse',
    };
    gallery.setPointerCapture(event.pointerId);
    gallery.classList.add('is-dragging');
  });

  gallery.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;

    const distance = drag.x - event.clientX;
    if (!drag.horizontal) {
      const vertical = event.clientY - drag.y;
      if (Math.abs(distance) < 6 || Math.abs(distance) < Math.abs(vertical)) return;
      drag.horizontal = true;
    }

    moveBy(distance);
    drag.x = event.clientX;
  });

  gallery.addEventListener('lostpointercapture', (event) => {
    if (drag?.id !== event.pointerId) return;

    drag = null;
    gallery.classList.remove('is-dragging');
  });

  gallery.addEventListener('wheel', (event) => {
    const distance = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
    if (event.ctrlKey || !distance) return;
    if (!event.shiftKey && Math.abs(distance) < Math.abs(event.deltaY)) return;
    if (event.cancelable) event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
    moveBy(distance * unit);
  }, { passive: false });

  gallery.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    moveBy(direction * gallery.clientWidth * 0.8);
  });
});
