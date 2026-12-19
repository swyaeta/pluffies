const backgrounds = [
    "images/day.png",
    "images/eveing.png",
    "images/night.png"
];

const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

let musicOn = false;

music.volume = 0.3;

// turn the music on and off
musicBtn.addEventListener("click", () => {
    if (musicOn) {
        music.pause();
        musicBtn.textContent = "🔇";
        musicOn = false;
    } else {
        music.play();
        musicBtn.textContent = "🔊";
        musicOn = true;
    }
});