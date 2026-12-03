const video = document.querySelector('.home-video');
const soundButton = document.querySelector('.home-sound');

const soundLabels = {
  de: { enable: 'Ton einschalten', disable: 'Ton ausschalten' },
  en: { enable: 'Turn sound on', disable: 'Turn sound off' },
  it: { enable: 'Attiva l’audio', disable: 'Disattiva l’audio' },
};

function updateSoundButton() {
  const labels = soundLabels[document.documentElement.lang] ?? soundLabels.de;
  soundButton.textContent = video.muted ? labels.enable : labels.disable;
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
