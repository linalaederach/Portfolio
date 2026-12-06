const projectImageOffsets = [0.04, 0.36, 0.12, 0.54, 0.22, 0.65, 0.07, 0.46, 0.29, 0.58, 0.02, 0.37];

document.querySelectorAll('.project-gallery').forEach((gallery, index) => {
  const track = gallery.querySelector('.project-track');
  const slides = track.querySelector('.project-slides');
  const firstImage = gallery.closest('.projects-page')
    ? slides.querySelector('img.project-image') ?? slides.querySelector('.project-image')
    : null;
  const projectText = firstImage ? slides.querySelector('.project-text') : null;

  if (projectText) {
    const updateImageHeight = () => {
      track.style.setProperty('--project-text-height', `${projectText.getBoundingClientRect().height}px`);
    };

    updateImageHeight();
    new ResizeObserver(updateImageHeight).observe(projectText);
  }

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

  function setInitialPosition() {
    gallery.scrollLeft = cycleWidth;
    if (!firstImage || !cycleWidth) return;

    const image = firstImage.getBoundingClientRect();
    const imageStart = image.left - slides.getBoundingClientRect().left;
    const imageOffset = gallery.hasAttribute('data-start-at-first-image')
      ? 0
      : projectImageOffsets[index % projectImageOffsets.length];
    const textStart = projectText?.getBoundingClientRect().left ?? Infinity;
    const availableOffset = Math.max(0, textStart - image.left - gallery.clientWidth - 1);
    moveBy(imageStart + Math.min(image.width * imageOffset, availableOffset));
  }

  function measureCycle() {
    const width = slides.getBoundingClientRect().width;
    if (!width || width === cycleWidth) return;

    const previousWidth = cycleWidth;
    cycleWidth = width;
    if (!previousWidth) {
      setInitialPosition();
      return;
    }

    const progress = (gallery.scrollLeft % previousWidth) / previousWidth;
    gallery.scrollLeft = cycleWidth * (1 + progress);
  }

  measureCycle();
  new ResizeObserver(measureCycle).observe(slides);

  if (firstImage) {
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted && cycleWidth) setInitialPosition();
    });
  }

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
