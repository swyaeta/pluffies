
const girl = document.getElementById("girl");
const fuzzy = document.getElementById("fuzzy");
const start = document.getElementById("start");
const play = document.querySelector(".play");
const attack = document.getElementById("attack");
const livesBox = document.getElementById("lives");
const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

// putting the music and sounds here
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

music.volume = 0.2;

const attackSound = new Audio("music/attack.mp3");
attackSound.volume = 0.5;

let musicOn = false;

// trying to play the music automatically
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

let lives = 3;
let fuzzyHealth = 30;
let jumping = false;
let attacking = false;
let gameStarted = false;
let gameOver = false;

let attackTimer;
let gameTimer;
let fuzzyPunchTimer;

// updating the hearts when buttercup gets hit
function updateLives() {
    livesBox.textContent = "❤️ ".repeat(lives);
}

// taking away fuzzy's health
function hitFuzzy() {
    if (gameOver) return;

    fuzzyHealth--;
    fuzzy.classList.add("hit");

    setTimeout(() => {
        fuzzy.classList.remove("hit");
    }, 300);

    if (fuzzyHealth <= 0) {
        endGame(true);
    }
}

// when fuzzy hits the girl
function hitGirl() {
    if (gameOver || jumping) return;

    lives--;
    updateLives();

    // playing the hit sound
    attackSound.currentTime = 0;
    attackSound.play().catch(() => {});

    girl.classList.add("hit");

    setTimeout(() => {
        girl.classList.remove("hit");
    }, 300);

    if (lives <= 0) {
        endGame(false);
    }
}

/* this is the punch thrown by the player */

function punch() {
    if (!gameStarted || gameOver || attacking) return;

    attacking = true;

    let move = girl.animate([
        { transform: "translateX(0)" },
        { transform: "translateX(300px) rotate(-8deg)", offset: 0.4 },
        { transform: "translateX(300px) rotate(8deg)", offset: 0.6 },
        { transform: "translateX(0)" }
    ], {
        duration: 800,
        easing: "ease-in-out"
    });

    attack.textContent = "💥";
    attack.style.display = "block";
    attack.style.left = "55%";
    attack.style.bottom = "30%";

    setTimeout(() => {
        if (!gameOver) {
            hitFuzzy();

            if (!gameOver) {
                clearTimeout(fuzzyPunchTimer);

                fuzzyPunchTimer = setTimeout(() => {
                    fuzzyPunch();
                }, 4000);
            }
        }

        attack.style.display = "none";
    }, 420);

    move.onfinish = () => {
        attacking = false;
    };
}

/* fuzzy attacks back after a punch */

function fuzzyPunch() {
    if (gameOver || !gameStarted) return;

    let warning = document.createElement("div");
    warning.textContent = "WATCH OUT!!";

    warning.style.position = "absolute";
    warning.style.top = "25%";
    warning.style.left = "50%";
    warning.style.transform = "translateX(-50%)";
    warning.style.color = "#713b20";
    warning.style.fontFamily = "'Lilita One', cursive";
    warning.style.fontSize = "35px";
    warning.style.zIndex = "20";
    warning.style.whiteSpace = "nowrap";
    warning.style.textShadow = "2px 2px 0 #fff1d5";

    play.appendChild(warning);

    setTimeout(() => {
        if (gameOver) {
            warning.remove();
            return;
        }

        let move = fuzzy.animate([
            { transform: "translateX(0)" },
            { transform: "translateX(-300px) rotate(-10deg)", offset: 0.4 },
            { transform: "translateX(-300px) rotate(10deg)", offset: 0.6 },
            { transform: "translateX(0)" }
        ], {
            duration: 1000,
            easing: "ease-in-out"
        });

        setTimeout(() => {
            if (gameOver) return;

            let punchEffect = document.createElement("div");
            punchEffect.className = "magic";
            punchEffect.textContent = "💥";
            punchEffect.style.display = "block";
            punchEffect.style.right = "35%";
            punchEffect.style.bottom = "30%";

            play.appendChild(punchEffect);

            if (!jumping) {
                hitGirl();
            }

            setTimeout(() => {
                punchEffect.remove();
            }, 400);

        }, 450);

        move.onfinish = () => {
            fuzzy.style.transform = "";
            warning.remove();
        };

    }, 3000);
}

/* this is the bomb attack */

function bomb() {
    if (!gameStarted || gameOver || attacking) return;

    attacking = true;

    let ball = document.createElement("div");
    ball.className = "bomb";
    ball.textContent = "💣";
    ball.style.left = "25%";
    ball.style.bottom = "28%";

    play.appendChild(ball);

    let move = ball.animate([
        { left: "25%", bottom: "28%", transform: "rotate(0deg)" },
        { left: "75%", bottom: "32%", transform: "rotate(360deg)" }
    ], {
        duration: 650
    });

    move.onfinish = () => {
        ball.remove();

        if (gameOver) {
            attacking = false;
            return;
        }

        let blast = document.createElement("div");
        blast.className = "explosion";
        blast.textContent = "💥";
        blast.style.left = "73%";
        blast.style.bottom = "28%";

        play.appendChild(blast);

        hitFuzzy();

        setTimeout(() => {
            blast.remove();
        }, 500);

        attacking = false;
    };
}

/* buttercup's laser attack */

function laser() {
    if (!gameStarted || gameOver || attacking) return;

    attacking = true;

    let beam = document.createElement("div");
    beam.className = "laser";

    play.appendChild(beam);

    requestAnimationFrame(() => {
        beam.classList.add("show");
    });

    setTimeout(() => {
        if (!gameOver) {
            hitFuzzy();
        }
    }, 300);

    setTimeout(() => {
        beam.remove();
        attacking = false;
    }, 850);
}

/* making the girl jump */

function jump() {
    if (!gameStarted || gameOver || jumping) return;

    jumping = true;
    girl.classList.add("jumping");

    setTimeout(() => {
        girl.classList.remove("jumping");
        jumping = false;
    }, 850);
}

/* fuzzy's different attacks */

function fuzzyAttack() {
    if (gameOver || !gameStarted) return;

    let attacks = [
        { symbol: "🪓", type: "log", speed: 750 },
        { symbol: "🌿", type: "grass", speed: 850 },
        { symbol: "💨", type: "wind", speed: 650 }
    ];

    let random = Math.floor(Math.random() * attacks.length);
    let move = attacks[random];

    fuzzy.classList.add("moving");

    setTimeout(() => {
        fuzzy.classList.remove("moving");

        if (gameOver) return;

        let thing = document.createElement("div");
        thing.className = "magic " + move.type;
        thing.textContent = move.symbol;
        thing.style.display = "block";
        thing.style.right = "12%";
        thing.style.bottom = "17%";

        play.appendChild(thing);

        let fly = thing.animate([
            { right: "12%", bottom: "17%", transform: "rotate(0deg)" },
            { right: "75%", bottom: "17%", transform: "rotate(-360deg)" }
        ], {
            duration: move.speed,
            easing: "linear"
        });

        fly.onfinish = () => {
            if (!gameOver && !jumping) {
                hitGirl();
            }

            thing.remove();

            if (!gameOver) {
                attackTimer = setTimeout(fuzzyAttack, 350);
            }
        };

    }, 300);
}

/* starting the game */

setTimeout(() => {
    if (gameOver) return;

    start.style.display = "none";
    gameStarted = true;

    fuzzyAttack();

    gameTimer = setTimeout(() => {
        endGame(false);
    }, 60000);

}, 3000);

/* the buttons for buttercup's moves */

document.querySelectorAll(".moves button").forEach(button => {
    button.addEventListener("click", () => {
        playMusic();

        if (button.dataset.move === "punch") punch();
        if (button.dataset.move === "bomb") bomb();
        if (button.dataset.move === "laser") laser();
    });
});

/* keyboard controls */

document.addEventListener("keydown", (e) => {
    if (gameOver) return;

    if (e.code === "Enter" || e.code === "Space") {
        playMusic();
    }

    if (e.code === "Enter") {
        e.preventDefault();
        if (!e.repeat) bomb();
    }

    if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) jump();
    }
});

/* showing the final result */

function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    gameStarted = false;

    clearTimeout(attackTimer);
    clearTimeout(gameTimer);
    clearTimeout(fuzzyPunchTimer);

    // stopping the music when the game ends
    music.pause();
    musicOn = false;
    musicBtn.textContent = "🔇";

    document.querySelectorAll(".laser, .bomb, .explosion, .magic").forEach(item => {
        item.remove();
    });

    attack.style.display = "none";
    result.classList.add("show");

    if (won) {
        resultTitle.textContent = "YOU WON!";
        resultText.textContent = "Fuzzy has lost his hill!";
    } else {
        resultTitle.textContent = "GAME OVER!";
        resultText.textContent = "Fuzzy won this round!";
    }
}
