document.querySelectorAll('.project-gallery').forEach((gallery) => {
  const track = gallery.querySelector('.project-track');
  const slides = track.querySelector('.project-slides');

  const copies = [];
  for (let index = 0; index < 2; index += 1) {
    const copy = slides.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a[href]').forEach((link) => {
      link.tabIndex = -1;
    });
    if (index === 0) track.prepend(copy);
    else track.append(copy);
    copies.push(copy);
  }

  const translatedTextSelector = '.project-text:is([data-en], [data-it]), .project-text :is([data-en], [data-it])';
  const translatedText = slides.querySelectorAll(translatedTextSelector);
  if (translatedText.length) {
    window.addEventListener('languagechange', () => {
      for (const copy of copies) {
        copy.querySelectorAll(translatedTextSelector).forEach((element, index) => {
          element.textContent = translatedText[index].textContent;
        });
      }
    });
  }

  let cycleWidth = 0;
  let drag = null;

  function moveBy(distance) {
    if (!cycleWidth) return;

    const offset = gallery.scrollLeft + distance;
    const position = ((offset % cycleWidth) + cycleWidth) % cycleWidth;
    gallery.scrollLeft = cycleWidth + position;
  }

  gallery.classList.add('is-looping');

  function measureCycle() {
    const width = slides.getBoundingClientRect().width;
    if (!width || width === cycleWidth) return;

    const progress = cycleWidth ? (gallery.scrollLeft % cycleWidth) / cycleWidth : 0;
    cycleWidth = width;
    gallery.scrollLeft = cycleWidth * (1 + progress);
  }

  measureCycle();
  new ResizeObserver(measureCycle).observe(slides);

  gallery.addEventListener('scroll', () => {
    // Recenter in an identical copy before native swipes reach either end.
    if (cycleWidth && (gallery.scrollLeft < cycleWidth / 2 || gallery.scrollLeft >= cycleWidth * 2)) {
      moveBy(0);
    }
  }, { passive: true });

  gallery.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return;
    if (event.target.closest('a[href]')) return;

    gallery.focus({ preventScroll: true });
    drag = {
      id: event.pointerId,
      x: event.clientX,
    };
    gallery.setPointerCapture(event.pointerId);
    gallery.classList.add('is-dragging');
  });

  gallery.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;

    moveBy(drag.x - event.clientX);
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
