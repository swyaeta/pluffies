const backgrounds = [
    "images/day.png",
    "images/eveing.png",
    "images/night.png"
];

const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

let musicOn = false;

music.volume = 0.3;

// try playing music when the page opens
window.addEventListener("load", () => {
    playMusic();
});

// playing the music
function playMusic() {
    music.play().then(() => {
        musicOn = true;
        musicBtn.textContent = "🔊";
    }).catch(() => {
        musicOn = false;
        musicBtn.textContent = "🔇";
    });
}

// turn the music on and off
musicBtn.addEventListener("click", () => {
    if (musicOn) {
        music.pause();
        musicBtn.textContent = "🔇";
        musicOn = false;
    } else {
        playMusic();
    }
});