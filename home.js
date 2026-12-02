const video = document.querySelector('.home-video');
const soundButton = document.querySelector('.home-sound');

function updateSoundButton() {
  soundButton.textContent = video.muted ? 'Ton einschalten' : 'Ton ausschalten';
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

window.addEventListener('pagehide', () => video.pause());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) playVideo();
});

playVideo();
