
const start = document.getElementById("start");
const girls = document.querySelectorAll(".girlBox img");
const mojo = document.getElementById("mojo");
const boss = document.querySelector(".boss");
const play = document.querySelector(".play");
const result = document.getElementById("result");
const teamLives = document.getElementById("teamLives");

const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

// sound effects
const mojoLaugh = new Audio("music/mojo.mp3");
const attackSound = new Audio("music/attack.mp3");

music.volume = 0.2;
mojoLaugh.volume = 0.5;
attackSound.volume = 0.5;

let musicOn = false;
let lives = 8;
let mojoLives = 80;
let gameOver = false;
let warning;
let attacks = [];
let attackTimer;
let moveTimer;

// show the lives the girls have left
function updateLives() {
    teamLives.textContent = "❤️ ".repeat(lives);
}

// try to play the background music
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
        musicOn = false;
        musicBtn.textContent = "🔇";
    } else {
        playMusic();
    }
});

// play a sound from the beginning
function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(() => {});
}

// make Mojo lose one life whenever the girls attack
function damageMojo() {
    if (gameOver) return;

    mojoLives--;

    mojo.classList.remove("mojoHit");
    void mojo.offsetWidth;
    mojo.classList.add("mojoHit");

    if (mojoLives <= 0) {
        endGame(true);
    }
}

// Bubbles and Buttercup shoot their lasers at Mojo
function laserAttack(girl) {
    const laser = document.createElement("div");

    const girlPos = girl.getBoundingClientRect();
    const mojoPos = mojo.getBoundingClientRect();
    const playPos = play.getBoundingClientRect();

    const x = girlPos.left + girlPos.width / 2 - playPos.left;
    const y = girlPos.top + girlPos.height / 2 - playPos.top;
    const x2 = mojoPos.left + mojoPos.width / 2 - playPos.left;
    const y2 = mojoPos.top + mojoPos.height / 2 - playPos.top;

    const distance = Math.hypot(x2 - x, y2 - y);
    const angle = Math.atan2(y2 - y, x2 - x);

    if (girl.id === "bubbles") {
        laser.className = "blueLaser";
    } else {
        laser.className = "greenLaser";
    }

    laser.style.left = x + "px";
    laser.style.top = y + "px";
    laser.style.width = distance + "px";
    laser.style.transform = `rotate(${angle}rad)`;

    play.appendChild(laser);

    setTimeout(() => {
        laser.remove();
    }, 400);

    damageMojo();
}

// Blossom goes closer and punches Mojo
function blossomAttack(girl) {
    girl.classList.remove("blossomPunch");
    void girl.offsetWidth;
    girl.classList.add("blossomPunch");

    setTimeout(damageMojo, 300);
}

// show a little message when all three girls attack together
function teamCombo() {
    const message = document.createElement("div");

    message.className = "warning";
    message.textContent = "POWERPUFF TEAM COMBO!";
    play.appendChild(message);

    setTimeout(() => {
        message.remove();
    }, 1000);
}

// decide which girl attacks when we click on her
function attackGirl(girl) {
    if (gameOver) return;

    // when they have only 2 lives left, all of them attack together
    if (lives <= 2) {
        girls.forEach(girl => {
            if (girl.id === "blossom") {
                blossomAttack(girl);
            } else {
                laserAttack(girl);
            }
        });

        teamCombo();
        attacks = [];
        return;
    }

    // otherwise, only the girl we click on attacks
    if (girl.id === "blossom") {
        blossomAttack(girl);
    } else {
        laserAttack(girl);
    }

    if (!attacks.includes(girl.id)) {
        attacks.push(girl.id);
    }

    if (attacks.length === 3) {
        teamCombo();
        attacks = [];
    }
}

// clicking on a girl makes her use her power
girls.forEach(girl => {
    girl.addEventListener("click", () => {
        attackGirl(girl);
    });
});

// move Mojo around so he doesn't stay in one place
function moveMojo() {
    if (gameOver) return;

    const places = [30, 40, 50, 60, 70];
    const place = Math.floor(Math.random() * places.length);

    boss.style.left = places[place] + "%";
}

// Mojo picks one of the girls to attack
function mojoAttack() {
    if (gameOver || warning) return;

    const names = ["BLOSSOM", "BUBBLES", "BUTTERCUP"];
    const target = names[Math.floor(Math.random() * names.length)];

    const girl = document.getElementById(target.toLowerCase());

    warning = document.createElement("div");
    warning.className = "warning";
    warning.textContent = "WATCH " + target + "!";
    play.appendChild(warning);

    // Mojo laughs before attacking
    playSound(mojoLaugh);

    girl.classList.add("girlHit");

    setTimeout(() => {
        girl.classList.remove("girlHit");
    }, 700);

    if (target === "BLOSSOM") {
        boss.classList.remove("mojoJump");
        void boss.offsetWidth;
        boss.classList.add("mojoJump");
    }

    setTimeout(() => {
        if (gameOver) return;

        warning.remove();
        warning = null;

        // play the hit sound when the attack lands
        playSound(attackSound);

        lives--;
        updateLives();

        play.classList.remove("shake");
        void play.offsetWidth;
        play.classList.add("shake");

        if (lives <= 0) {
            endGame(false);
        }
    }, 700);
}

// show who won when the game is over
function endGame(win) {
    if (gameOver) return;

    gameOver = true;

    clearInterval(attackTimer);
    clearInterval(moveTimer);

    music.pause();
    musicOn = false;
    musicBtn.textContent = "🔇";

    if (warning) {
        warning.remove();
    }

    result.style.display = "flex";

    if (win) {
        result.querySelector("h1").textContent = "TOWNSVILLE IS SAVED!";
        result.querySelector("p").textContent = "The Powerpuff Girls defeated Mojo Jojo!";
    } else {
        result.querySelector("h1").textContent = "MOJO JOJO WON!";
        result.querySelector("p").textContent = "The girls ran out of lives!";
    }
}

// start everything after the intro
function startGame() {
    start.style.display = "none";
    updateLives();

    // try to start the music automatically
    playMusic();

    attackTimer = setInterval(mojoAttack, 1300);
    moveTimer = setInterval(moveMojo, 700);

    setTimeout(mojoAttack, 700);
}

updateLives();
setTimeout(startGame, 3000);
