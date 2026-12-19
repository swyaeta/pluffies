
const girl = document.getElementById("girl");
const him = document.getElementById("him");
const start = document.getElementById("start");
const play = document.querySelector(".play");
const laser = document.getElementById("laser");
const attack = document.getElementById("attack");
const livesBox = document.getElementById("lives");
const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");
const warning = document.getElementById("warning");

// adding the music and hit sound
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

music.volume = 0.2;

const attackSound = new Audio("music/attack.mp3");
attackSound.volume = 0.5;

let musicOn = false;

// try to play music automatically
function playMusic() {
    music.play().then(() => {
        musicOn = true;
        musicBtn.textContent = "🔊";
    }).catch(() => {
        musicOn = false;
        musicBtn.textContent = "🔇";
    });
}

// try playing when the page opens
window.addEventListener("load", () => {
    playMusic();
});

// turning the music on and off
musicBtn.addEventListener("click", () => {
    if (musicOn) {
        music.pause();
        musicOn = false;
        musicBtn.textContent = "🔇";
    } else {
        playMusic();
    }
});

const characters = {
    buttercup: "images/buttercup.png",
    blossom: "images/blossom.png",
    bubbles: "images/bubbles.png"
};

const selected = new URLSearchParams(location.search).get("character");
girl.src = characters[selected] || characters.buttercup;

let lives = 5;
let himHealth = 25;
let gameStarted = false;
let gameOver = false;
let himVisible = false;

let appearTimer;
let attackTimer;
let hideTimer;
let introTimer;
let warningTimer;

// updating the hearts
function updateLives() {
    livesBox.textContent = "❤️ ".repeat(lives);
}

// showing the final result
function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    gameStarted = false;
    himVisible = false;

    clearTimeout(appearTimer);
    clearTimeout(attackTimer);
    clearTimeout(hideTimer);
    clearTimeout(introTimer);
    clearTimeout(warningTimer);

    // stopping the music when the game ends
    music.pause();
    musicOn = false;
    musicBtn.textContent = "🔇";

    him.classList.remove("show");
    laser.classList.remove("show");
    attack.classList.remove("show");
    warning.style.display = "none";

    result.classList.add("show");

    if (won) {
        resultTitle.textContent = "YOU WON!";
        resultText.textContent = "You defeated HIM!";
    } else {
        resultTitle.textContent = "GAME OVER!";
        resultText.textContent = "HIM has taken over his dimension!";
    }
}

// when HIM attacks the girl
function hitGirl() {
    if (gameOver) return;

    lives--;
    updateLives();

    // playing the hit sound
    attackSound.currentTime = 0;
    attackSound.play().catch(() => {});

    girl.animate([
        { opacity: 1 },
        { opacity: 0.2 },
        { opacity: 1 },
        { opacity: 0.2 },
        { opacity: 1 }
    ], {
        duration: 450
    });

    if (lives <= 0) {
        endGame(false);
    }
}

// taking away HIM's health
function hitHim() {
    if (gameOver) return;

    himHealth--;

    him.animate([
        { opacity: 1 },
        { opacity: 0.2 },
        { opacity: 1 }
    ], {
        duration: 250
    });

    if (himHealth <= 0) {
        endGame(true);
    }
}

// making HIM appear in different places
function randomPosition() {
    const positions = [
        { left: "5%", top: "15%" },
        { left: "75%", top: "15%" },
        { left: "5%", top: "55%" },
        { left: "75%", top: "55%" },
        { left: "40%", top: "10%" },
        { left: "40%", top: "60%" },
        { left: "80%", top: "38%" },
        { left: "5%", top: "38%" }
    ];

    const random = Math.floor(Math.random() * positions.length);

    him.style.left = positions[random].left;
    him.style.top = positions[random].top;
    him.style.bottom = "auto";
}

// turning HIM towards the girl
function turnHim() {
    const girlRect = girl.getBoundingClientRect();
    const himRect = him.getBoundingClientRect();

    if (girlRect.left < himRect.left) {
        him.style.transform = "scaleX(-1)";
    } else {
        him.style.transform = "scaleX(1)";
    }
}

// making the girl face HIM
function turnGirl() {
    const girlRect = girl.getBoundingClientRect();
    const himRect = him.getBoundingClientRect();

    if (himRect.left < girlRect.left) {
        girl.style.transform = "translateX(-50%) scaleX(-1)";
    } else {
        girl.style.transform = "translateX(-50%) scaleX(1)";
    }
}

// showing HIM on the screen
function showHim() {
    if (gameOver || !gameStarted) return;

    randomPosition();

    him.classList.add("show");
    himVisible = true;

    turnHim();
    turnGirl();

    attackTimer = setTimeout(() => {
        if (!gameOver && himVisible) {
            himAttack();
        }
    }, 900);
}

// when HIM attacks the girl
function himAttack() {
    if (gameOver || !himVisible) return;

    himVisible = false;
    him.classList.remove("show");

    hitGirl();

    if (gameOver) return;

    hideTimer = setTimeout(() => {
        if (!gameOver) {
            appearTimer = setTimeout(showHim, 500);
        }
    }, 300);
}

// shooting a laser when HIM is clicked
function shootLaser() {
    if (!gameStarted || gameOver || !himVisible) return;

    himVisible = false;
    clearTimeout(attackTimer);

    turnGirl();

    const girlRect = girl.getBoundingClientRect();
    const himRect = him.getBoundingClientRect();
    const playRect = play.getBoundingClientRect();

    const x1 = girlRect.left + girlRect.width / 2 - playRect.left;
    const y1 = girlRect.top + girlRect.height / 2 - playRect.top;
    const x2 = himRect.left + himRect.width / 2 - playRect.left;
    const y2 = himRect.top + himRect.height / 2 - playRect.top;

    const distance = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

    laser.style.display = "block";
    laser.style.left = x1 + "px";
    laser.style.top = y1 + "px";
    laser.style.width = distance + "px";
    laser.style.transform = `rotate(${angle}deg)`;

    laser.classList.add("show");

    hitHim();
    him.classList.remove("show");

    hideTimer = setTimeout(() => {
        laser.classList.remove("show");
        laser.style.display = "none";

        if (!gameOver) {
            appearTimer = setTimeout(showHim, 250);
        }
    }, 150);
}

him.addEventListener("click", shootLaser);

// showing the intro before the game begins
function startGame() {
    start.style.display = "flex";

    introTimer = setTimeout(() => {
        if (gameOver) return;

        start.style.display = "none";

        warning.textContent = "WHERE AM I???";
        warning.style.color = "white";
        warning.style.display = "block";

        warningTimer = setTimeout(() => {
            warning.style.display = "none";

            if (gameOver) return;

            gameStarted = true;
            updateLives();

            appearTimer = setTimeout(showHim, 700);
        }, 5000);

    }, 3000);
}

startGame();
