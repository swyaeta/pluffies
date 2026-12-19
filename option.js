
const girls = [
    {
        name: "Buttercup",
        image: "images/buttercup.png",
        background: "buttercup",
        description: "My personal favourite :P"
    },
    {
        name: "Blossom",
        image: "images/blossom.png",
        background: "blossom",
        description: "The leader of the pack! <3"
    },
    {
        name: "Bubbles",
        image: "images/bubbles.png",
        background: "bubbles",
        description: "The cutest one, obviously!"
    }
];

let currentGirl = 0;

const girlImage = document.getElementById("girl");
const description = document.getElementById("description");

// get the selected level from the URL
const params = new URLSearchParams(window.location.search);
const selectedLevel = params.get("level");

function showGirl() {
    const girl = girls[currentGirl];

    // change the character
    girlImage.src = girl.image;
    girlImage.alt = girl.name;

    // change the background
    document.body.className = girl.background;

    // update the description
    description.textContent = girl.description;
}

// right button
document.getElementById("switch2").addEventListener("click", () => {
    currentGirl = (currentGirl + 1) % girls.length;
    showGirl();
});

// left button
document.getElementById("switch1").addEventListener("click", () => {
    currentGirl = (currentGirl - 1 + girls.length) % girls.length;
    showGirl();
});

// GO button
document.getElementById("go").addEventListener("click", () => {

    const levels = {
        princess: "level1.html",
        fuzzy: "level2.html",
        him: "level3.html"
    };

    const destination = levels[selectedLevel];

    if (!destination) {
        alert("Please select a valid level!");
        return;
    }

    const selectedGirl = girls[currentGirl].name.toLowerCase();

    window.location.href = `${destination}?character=${selectedGirl}`;
});

// music button
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

let musicOn = false;

music.volume = 0.3;

// try to play music when the page opens
window.addEventListener("load", () => {
    music.play().then(() => {
        musicOn = true;
        musicBtn.textContent = "🔊";
    }).catch(() => {
        musicOn = false;
        musicBtn.textContent = "🔇";
    });
});

// turn the music on and off
musicBtn.addEventListener("click", () => {
    if (musicOn) {
        music.pause();
        musicBtn.textContent = "🔇";
        musicOn = false;
    } else {
        music.play().then(() => {
            musicOn = true;
            musicBtn.textContent = "🔊";
        }).catch(() => {});
    }
});

showGirl();
