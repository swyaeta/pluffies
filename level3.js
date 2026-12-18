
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

function updateLives() {
    livesBox.textContent = "❤️ ".repeat(lives);
}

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

function hitGirl() {
    if (gameOver) return;

    lives--;
    updateLives();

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

function turnHim() {
    const girlRect = girl.getBoundingClientRect();
    const himRect = him.getBoundingClientRect();

    if (girlRect.left < himRect.left) {
        him.style.transform = "scaleX(-1)";
    } else {
        him.style.transform = "scaleX(1)";
    }
}

function turnGirl() {
    const girlRect = girl.getBoundingClientRect();
    const himRect = him.getBoundingClientRect();

    if (himRect.left < girlRect.left) {
        girl.style.transform = "translateX(-50%) scaleX(-1)";
    } else {
        girl.style.transform = "translateX(-50%) scaleX(1)";
    }
}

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
