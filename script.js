const scrollButtons = document.querySelectorAll("[data-scroll]");
scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(button.dataset.scroll)?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

const promiseObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        promiseObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.35 }
);

document.querySelectorAll(".promise").forEach((promise, index) => {
  promise.style.transitionDelay = `${index * 120}ms`;
  promiseObserver.observe(promise);
});

const answerButton = document.querySelector("#answerButton");
const responseMessage = document.querySelector("#responseMessage");
const loveDialog = document.querySelector("#loveDialog");
const loveDialogActions = document.querySelector("#loveDialogActions");
const loveYesButton = document.querySelector("#loveYesButton");
const loveNotYetButton = document.querySelector("#loveNotYetButton");

answerButton.addEventListener("click", () => {
  loveDialog.showModal();
  requestAnimationFrame(moveNotYetButton);
});

loveDialog.addEventListener("close", () => {
  loveNotYetButton.removeAttribute("style");
});

window.addEventListener("resize", () => {
  if (loveDialog.open) {
    requestAnimationFrame(moveNotYetButton);
  }
});

loveYesButton.addEventListener("click", () => {
  loveDialog.close();
  answerButton.classList.add("selected");
  answerButton.querySelector("span:first-child").textContent = "Thank you";
  responseMessage.textContent = "I LOVE YOU ALWAYS BABA.";
});

function moveNotYetButton() {
  const areaWidth = loveDialogActions.clientWidth;
  const areaHeight = loveDialogActions.clientHeight;
  const buttonWidth = loveNotYetButton.offsetWidth;
  const buttonHeight = loveNotYetButton.offsetHeight;
  const maxLeft = Math.max(0, areaWidth - buttonWidth);
  const maxTop = Math.max(0, areaHeight - buttonHeight);
  const areaRect = loveDialogActions.getBoundingClientRect();
  const yesRect = loveYesButton.getBoundingClientRect();
  const yesLeft = yesRect.left - areaRect.left;
  const yesTop = yesRect.top - areaRect.top;
  const gap = 16;

  const overlapsYes = (left, top) =>
    left < yesLeft + loveYesButton.offsetWidth + gap &&
    left + buttonWidth + gap > yesLeft &&
    top < yesTop + loveYesButton.offsetHeight + gap &&
    top + buttonHeight + gap > yesTop;

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const left = Math.random() * maxLeft;
    const top = Math.random() * maxTop;

    if (!overlapsYes(left, top)) {
      loveNotYetButton.style.left = `${left}px`;
      loveNotYetButton.style.top = `${top}px`;
      return;
    }
  }

  const fallbackPositions = [
    [0, 0],
    [maxLeft, 0],
    [0, maxTop],
    [maxLeft, maxTop]
  ];

  let safePosition = fallbackPositions.find(([left, top]) => !overlapsYes(left, top));

  if (!safePosition) {
    for (let top = 0; top <= maxTop && !safePosition; top += 4) {
      for (let left = 0; left <= maxLeft; left += 4) {
        if (!overlapsYes(left, top)) {
          safePosition = [left, top];
          break;
        }
      }
    }
  }

  if (safePosition) {
    loveNotYetButton.style.left = `${safePosition[0]}px`;
    loveNotYetButton.style.top = `${safePosition[1]}px`;
  }
}

loveNotYetButton.addEventListener("pointerenter", moveNotYetButton);
loveNotYetButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  moveNotYetButton();
});
loveNotYetButton.addEventListener("touchstart", (event) => {
  event.preventDefault();
  moveNotYetButton();
}, { passive: false });
loveNotYetButton.addEventListener("click", (event) => {
  event.preventDefault();
  moveNotYetButton();
});
loveNotYetButton.addEventListener("focus", moveNotYetButton);

const musicButton = document.querySelector(".music-toggle");
let youtubePlayer;
let autoplayMuted = true;
let hasAttemptedUnmute = false;

const youtubeScript = document.createElement("script");
youtubeScript.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(youtubeScript);

window.onYouTubeIframeAPIReady = () => {
  youtubePlayer = new YT.Player("youtubePlayer", {
    height: "1",
    width: "1",
    videoId: "BK0p3aXz9to",
    playerVars: {
      autoplay: 1,
      controls: 0,
      mute: 1,
      loop: 1,
      playlist: "BK0p3aXz9to",
      rel: 0
    },
    events: {
      onReady: (event) => {
        event.target.mute();
        event.target.setVolume(35);
        event.target.playVideo();
      }
    }
  });
};

musicButton.addEventListener("click", () => {
  const isPlaying = musicButton.classList.toggle("is-playing");
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicButton.querySelector(".music-label").textContent = isPlaying
    ? "Sound on"
    : "Sound off";

  if (isPlaying) {
    if (youtubePlayer?.playVideo) {
      youtubePlayer.unMute();
      youtubePlayer.setVolume(35);
      youtubePlayer.playVideo();
      autoplayMuted = false;
      hasAttemptedUnmute = true;
    }
  } else if (youtubePlayer?.pauseVideo) {
    youtubePlayer.pauseVideo();
  }
});

function enableSoundOnFirstInteraction(event) {
  if (event.target.closest(".music-toggle")) {
    return;
  }

  if (hasAttemptedUnmute || !autoplayMuted || !youtubePlayer?.unMute) {
    return;
  }

  hasAttemptedUnmute = true;
  autoplayMuted = false;
  youtubePlayer.unMute();
  youtubePlayer.setVolume(35);
  youtubePlayer.playVideo();
  musicButton.classList.add("is-playing");
  musicButton.setAttribute("aria-pressed", "true");
  musicButton.querySelector(".music-label").textContent = "Sound on";
  document.removeEventListener("pointerdown", enableSoundOnFirstInteraction);
}

document.addEventListener("pointerdown", enableSoundOnFirstInteraction);
