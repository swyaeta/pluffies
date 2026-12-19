
const game = document.querySelector(".game");
const girl = document.getElementById("girl");
const princess = document.getElementById("princess");

const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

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

/* button to turn the music on and off */

musicBtn.addEventListener("click", () => {
    if (musicOn) {
        music.pause();
        musicOn = false;
        musicBtn.textContent = "🔇";
    } else {
        playMusic();
    }
});

/* changing the girl depending on who was selected */

const characters = {
    buttercup: "images/buttercup.png",
    blossom: "images/blossom.png",
    bubbles: "images/bubbles.png"
};

const selected = new URLSearchParams(location.search).get("character");
girl.src = characters[selected] || characters.buttercup;

/* all the game stuff */

const livesBox = document.createElement("div");
livesBox.className = "lives";
game.appendChild(livesBox);

let started = false;
let gameOver = false;
let running = false;

let gameTime = 0;
let lastTime = 0;
let lives = 3;

let chase = 0;
let shown = 0;

let jumpStartedAt = null;
let invincibleUntil = 0;
let attack = null;
let lastAttack = null;
let nextAttackAt = 6000;

/* showing how many lives are left */

function drawLives() {
    livesBox.textContent = "";

    for (let i = 0; i < 3; i++) {
        const heart = document.createElement("span");
        heart.textContent = "♥";

        if (i >= lives) {
            heart.className = "lost";
        }

        livesBox.appendChild(heart);
    }
}

drawLives();

/* waiting for the intro to finish */

setTimeout(() => {
    started = true;
}, 2000);

/* making the girl run when enter is pressed */

function setRunning(value) {
    running = value && started && !gameOver;

    document.body.classList.toggle("running", running);

    if (running && !attack) {
        princess.classList.add("running");
    } else {
        princess.classList.remove("running");
    }
}

/* checking which key is pressed */

document.addEventListener("keydown", event => {
    if (event.code === "Enter") {
        event.preventDefault();
        playMusic();

        if (!event.repeat) {
            setRunning(true);
        }
    }

    if (event.code === "Space" && started && !gameOver) {
        event.preventDefault();
        playMusic();

        if (!event.repeat) {
            jump();
        }
    }
});

document.addEventListener("keyup", event => {
    if (event.code === "Enter") {
        setRunning(false);
    }
});

window.addEventListener("blur", () => {
    setRunning(false);
});

/* making the girl jump */

function jump() {
    if (isJumping()) return;

    jumpStartedAt = gameTime;
    girl.classList.add("jumping");
}

girl.addEventListener("animationend", event => {
    if (event.animationName === "jump") {
        girl.classList.remove("jumping");
    }
});

function isJumping() {
    return jumpStartedAt !== null &&
        gameTime - jumpStartedAt < 650;
}

function isAirborne() {
    if (jumpStartedAt === null) return false;

    const time = gameTime - jumpStartedAt;
    return time >= 80 && time <= 570;
}

/* moving princess closer to the girl */

function princessX() {
    return 76 + (50 - 76) * shown;
}

function moveChase(delta) {
    if (!running) return;

    chase = Math.min(chase + delta / 60000, 1);

    shown += (chase - shown) * (1 - Math.exp(-delta / 120));

    princess.style.left = princessX() + "%";

    if (chase >= 1 && shown > 0.995) {
        endGame(true);
    }
}

/* keeping the game running */

function play(now) {
    if (!lastTime) lastTime = now;

    const delta = Math.min(now - lastTime, 100);
    lastTime = now;

    if (started && !gameOver) {
        gameTime += delta;

        moveChase(delta);

        if (!gameOver) {
            updateAttack();
        }
    }

    requestAnimationFrame(play);
}

requestAnimationFrame(play);

/* all the different attacks princess can use */

function beam(height, delay = 0) {
    return {
        kind: "laser",
        height: height,
        delay: delay
    };
}

function shot(icon, height, travel, spin, tilt = 0, delay = 0) {
    return {
        kind: "shot",
        icon: icon,
        height: height,
        travel: travel,
        spin: spin,
        tilt: tilt,
        delay: delay
    };
}

const attacks = [
    { from: 0, parts: [beam("low")] },
    { from: 0, parts: [shot("💰", "low", 1500, 360)] },
    { from: 0, parts: [shot("💎", "high", 1300, 360)] },
    { from: 0.1, parts: [beam("high")] },
    { from: 0.2, parts: [shot("💥", "low", 1700, 0)] },
    { from: 0.2, parts: [shot("💳", "high", 1200, 720)] },
    { from: 0.25, parts: [beam("low"), beam("low", 1500)] },
    { from: 0.3, parts: [shot("🚀", "low", 1100, 0, -135)] },
    {
        from: 0.4,
        parts: [
            shot("💰", "low", 1400, 360),
            shot("💰", "low", 1400, 360, 0, 800),
            shot("💰", "low", 1400, 360, 0, 1600)
        ]
    },
    { from: 0.5, parts: [beam("low"), beam("high", 1500)] },
    {
        from: 0.6,
        parts: [
            shot("💎", "high", 1200, 360),
            shot("🚀", "low", 1000, 0, -135, 600)
        ]
    },
    {
        from: 0.7,
        parts: [
            beam("high"),
            beam("low", 1500),
            shot("💳", "high", 1100, 720, 0, 2400)
        ]
    }
];

/* picking an attack randomly */

function pickAttack() {
    let choices = attacks.filter(item =>
        item.from <= chase && item !== lastAttack
    );

    const picked = choices[Math.floor(Math.random() * choices.length)];

    lastAttack = picked;
    return picked;
}

/* adding the attack to the game */

function makeElement(className) {
    const element = document.createElement("div");
    element.className = className;
    game.appendChild(element);
    return element;
}

/* setting when the attack should hit */

function buildPart(definition, speed) {
    const fireAt = gameTime + 700 + definition.delay;

    let travel = 1400;
    let hitDelay = 980;
    let startX = 0;

    if (definition.kind === "shot") {
        startX = princessX() - 8;

        travel = Math.round(definition.travel * speed);
        hitDelay = travel * 0.78;

        const reach = (startX - 21) / (startX - 8);
        travel = Math.round(hitDelay / reach);
    }

    return {
        def: definition,
        fireAt: fireAt,
        hitAt: fireAt + hitDelay,
        endAt: fireAt + travel + 100,
        travel: travel,
        startX: startX,
        el: null,
        fired: false,
        checked: false,
        done: false
    };
}

/* making princess attack */

function startAttack() {
    const picked = pickAttack();
    const speed = 1 - 0.35 * chase;

    const parts = picked.parts.map(item =>
        buildPart(item, speed)
    );

    attack = {
        parts: parts,
        endAt: Math.max(...parts.map(item => item.endAt))
    };

    nextAttackAt = gameTime + 6000;

    princess.classList.remove("running");
    princess.classList.add("attacking", "charging");
}

/* checking and moving the attacks */

function updateAttack() {
    if (!attack) {
        if (gameTime >= nextAttackAt) {
            startAttack();
        }
        return;
    }

    for (const part of attack.parts) {
        if (gameOver) return;

        if (!part.fired && gameTime >= part.fireAt) {
            fire(part);
        }

        if (part.fired && !part.checked && gameTime >= part.hitAt) {
            checkHit(part);
            if (gameOver) return;
        }

        if (part.fired && !part.done && gameTime >= part.endAt) {
            part.done = true;

            if (part.el) {
                part.el.remove();
            }
        }
    }

    if (!gameOver && gameTime >= attack.endAt) {
        finishAttack();
    }
}

/* showing the lasers and flying objects */

function fire(part) {
    part.fired = true;
    princess.classList.remove("charging");

    const definition = part.def;

    if (definition.kind === "laser") {
        const element = makeElement("laser");
        element.className = "laser " + definition.height + " show";
        part.el = element;
    } else {
        const element = makeElement("projectile");

        element.textContent = definition.icon;
        element.style.setProperty("--from", part.startX + "%");
        element.style.setProperty("--travel", part.travel + "ms");
        element.style.setProperty("--spin", definition.spin + "deg");
        element.style.setProperty("--tilt", definition.tilt + "deg");

        element.className = "projectile " + definition.height + " show";
        part.el = element;
    }
}

/* checking if the girl avoided the attack */

function checkHit(part) {
    part.checked = true;

    const lowAttack = part.def.height === "low";
    const dodged = lowAttack ? isAirborne() : !isAirborne();

    if (dodged) {
        sparkle();
    } else if (gameTime >= invincibleUntil) {
        takeHit();
    }
}

/* when princess hits the girl */

function takeHit() {
    invincibleUntil = gameTime + 900;

    lives--;

    attackSound.currentTime = 0;
    attackSound.play().catch(() => {});

    drawLives();

    chase = Math.max(chase - 15 / 60, 0);

    game.classList.add("shake");

    setTimeout(() => {
        game.classList.remove("shake");
    }, 350);

    if (lives <= 0) {
        endGame(false);
        return;
    }

    girl.classList.add("hurt");

    setTimeout(() => {
        girl.classList.remove("hurt");
    }, 700);
}

/* little sparkles when the girl dodges */

function sparkle() {
    const box = girl.getBoundingClientRect();
    const spark = document.createElement("div");

    spark.className = "spark";
    spark.textContent = "✨";
    spark.style.left = box.left + box.width / 2 + "px";
    spark.style.top = box.top + "px";

    document.body.appendChild(spark);

    setTimeout(() => {
        spark.remove();
    }, 700);
}

/* removing the attack after it finishes */

function finishAttack() {
    attack.parts.forEach(part => {
        if (part.el) {
            part.el.remove();
        }
    });

    attack = null;

    princess.classList.remove("attacking", "charging");

    if (running) {
        princess.classList.add("running");
    }
}

/* showing if we won or lost */

function showResult(won) {
    setRunning(false);

    girl.classList.remove("jumping", "hurt");

    resultTitle.textContent = won ? "YOU WON!" : "YOU LOST!";

    resultText.textContent = won
        ? "Townsville is safe again!"
        : "Princess Morbucks escaped!";

    result.classList.add("show");
}

/* ending the game */

function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    running = false;

    document.body.classList.remove("running");

    // stop the music when the game ends
    music.pause();
    musicOn = false;
    musicBtn.textContent = "🔇";

    if (attack) {
        attack.parts.forEach(part => {
            if (part.el) {
                part.el.remove();
            }
        });
    }

    attack = null;

    princess.classList.remove("running", "attacking", "charging");

    if (won) {
        girl.style.transition = "left 0.45s ease-in";
        girl.style.left = princessX() - 12 + "%";

        setTimeout(() => {
            showResult(true);
        }, 700);
    } else {
        showResult(false);
    }
}
