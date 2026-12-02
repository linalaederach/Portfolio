const video = document.querySelector('.home-video');
const soundButton = document.querySelector('.home-sound');

function updateSoundButton() {
  const english = document.documentElement.lang === 'en';
  const enableSound = english ? 'Turn sound on' : 'Ton einschalten';
  const disableSound = english ? 'Turn sound off' : 'Ton ausschalten';
  soundButton.textContent = video.muted ? enableSound : disableSound;
}

async function playVideo() {
  try {
    await video.play();
  } catch (error) {
    if (error.name !== 'NotAllowedError') return;

    video.muted = true;
    // Some browsers also block muted autoplay. The button can start playback.
    video.play().catch(() => {});
  }

  updateSoundButton();
  soundButton.hidden = false;
}

soundButton.addEventListener('click', () => {
  video.muted = !video.muted;
  updateSoundButton();
  playVideo();
});

window.addEventListener('languagechange', updateSoundButton);
window.addEventListener('pagehide', () => video.pause());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) playVideo();
});

playVideo();
