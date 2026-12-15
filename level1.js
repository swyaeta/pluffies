
const CHASE_TIME = 50 * 1000;
const PUSH_BACK = 15 / 60;
const PRINCESS_START = 76;
const PRINCESS_END = 50;
const GIRL_HIT_X = 21;
const SHOT_END_X = 8;

const START_DELAY = 2000;
const FIRST_ATTACK = 6000;
const ATTACK_EVERY = 6000;
const WINDUP = 700;
const LIVES = 3;
const HIT_PAUSE = 900;

const JUMP_TIME = 650;
const AIR_START = 80;
const AIR_END = 570;

const LASER_TIME = 1400;
const LASER_HIT_AT = 980;
const SHOT_HIT_POINT = 0.78;

const beam = (height, delay = 0) => ({
    kind: "laser",
    height,
    delay
});

const shot = (icon, height, travel, spin, tilt = 0, delay = 0) => ({
    kind: "shot",
    icon,
    height,
    travel,
    spin,
    tilt,
    delay
});

const ATTACKS = [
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

const game = document.querySelector(".game");
const girl = document.getElementById("girl");
const princess = document.getElementById("princess");

const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

const livesBox = document.createElement("div");
livesBox.className = "lives";
game.appendChild(livesBox);

let started = false;
let gameOver = false;
let running = false;

let gameTime = 0;
let lastTime = 0;
let lives = LIVES;

let chase = 0;
let shown = 0;

let jumpStartedAt = null;
let invincibleUntil = 0;
let attack = null;
let lastAttack = null;
let nextAttackAt = FIRST_ATTACK;

const characters = {
    buttercup: "images/buttercup.png",
    blossom: "images/blossom.png",
    bubbles: "images/bubbles.png"
};

const selected = new URLSearchParams(location.search).get("character");
girl.src = characters[selected] || characters.buttercup;

function drawLives() {
    livesBox.textContent = "";

    for (let i = 0; i < LIVES; i++) {
        const heart = document.createElement("span");
        heart.textContent = "♥";

        if (i >= lives) {
            heart.className = "lost";
        }

        livesBox.appendChild(heart);
    }
}

drawLives();



setTimeout(() => {
    started = true;
}, START_DELAY);



function setRunning(value) {
    running = value && started && !gameOver;

    document.body.classList.toggle("running", running);

    if (running && !attack) {
        princess.classList.add("running");
    } else {
        princess.classList.remove("running");
    }
}

document.addEventListener("keydown", event => {
    if (event.code === "Enter") {
        event.preventDefault();

        if (!event.repeat) {
            setRunning(true);
        }
    }

    if (event.code === "Space" && started && !gameOver) {
        event.preventDefault();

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

/* STOP RUNNING IF THE PLAYER LEAVES THE WINDOW */

window.addEventListener("blur", () => {
    setRunning(false);
});

/* JUMP */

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
        gameTime - jumpStartedAt < JUMP_TIME;
}

function isAirborne() {
    if (jumpStartedAt === null) return false;

    const t = gameTime - jumpStartedAt;
    return t >= AIR_START && t <= AIR_END;
}

/* CHASE */

function princessX() {
    return PRINCESS_START +
        (PRINCESS_END - PRINCESS_START) * shown;
}

function moveChase(delta) {
    // Chase only moves while Enter is held.
    if (!running) return;

    chase = Math.min(chase + delta / CHASE_TIME, 1);

    shown += (chase - shown) *
        (1 - Math.exp(-delta / 120));

    princess.style.left = princessX() + "%";

    if (chase >= 1 && shown > 0.995) {
        endGame(true);
    }
}

/* this for a game loop */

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

/* this are the attacks */

function makeElement(className) {
    const el = document.createElement("div");
    el.className = className;
    game.appendChild(el);
    return el;
}

function pickAttack(progress) {
    const pool = ATTACKS.filter(a =>
        a.from <= progress && a !== lastAttack
    );

    const pick = pool[Math.floor(Math.random() * pool.length)];

    lastAttack = pick;
    return pick;
}

function buildPart(def, speedUp) {
    const fireAt = gameTime + WINDUP + def.delay;

    let travel = LASER_TIME;
    let hitDelay = LASER_HIT_AT;
    let startX = 0;

    if (def.kind === "shot") {
        startX = princessX() - 8;

        travel = Math.round(def.travel * speedUp);
        hitDelay = travel * SHOT_HIT_POINT;

        const reach = (startX - GIRL_HIT_X) /
            (startX - SHOT_END_X);

        travel = Math.round(hitDelay / reach);
    }

    return {
        def,
        fireAt,
        hitAt: fireAt + hitDelay,
        endAt: fireAt + travel + 100,
        travel,
        startX,
        el: null,
        fired: false,
        checked: false,
        done: false
    };
}

/* START ATTACK */

function startAttack() {
    const progress = Math.min(chase, 1);
    const def = pickAttack(progress);
    const speedUp = 1 - 0.35 * progress;

    const parts = def.parts.map(part =>
        buildPart(part, speedUp)
    );

    attack = {
        parts,
        endAt: Math.max(...parts.map(part => part.endAt))
    };

    nextAttackAt = gameTime + ATTACK_EVERY;

    princess.classList.remove("running");
    princess.classList.add("attacking", "charging");
}

/* UPDATE ATTACK */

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

        if (
            part.fired &&
            !part.checked &&
            gameTime >= part.hitAt
        ) {
            checkHit(part);
            if (gameOver) return;
        }

        if (
            part.fired &&
            !part.done &&
            gameTime >= part.endAt
        ) {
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

/* FIRE */

function fire(part) {
    part.fired = true;
    princess.classList.remove("charging");

    const def = part.def;

    if (def.kind === "laser") {
        const el = makeElement("laser");
        el.className = "laser " + def.height + " show";
        part.el = el;
        return;
    }

    const el = makeElement("projectile");

    el.textContent = def.icon;
    el.style.setProperty("--from", part.startX + "%");
    el.style.setProperty("--travel", part.travel + "ms");
    el.style.setProperty("--spin", def.spin + "deg");
    el.style.setProperty("--tilt", def.tilt + "deg");

    el.className = "projectile " + def.height + " show";
    part.el = el;
}

/* CHECK DODGE */

function checkHit(part) {
    part.checked = true;

    const jumpOver = part.def.height === "low";
    const dodged = jumpOver ? isAirborne() : !isAirborne();

    if (dodged) {
        sparkle();
    } else if (gameTime >= invincibleUntil) {
        takeHit();
    }
}

/* DAMAGE */

function takeHit() {
    invincibleUntil = gameTime + HIT_PAUSE;

    lives--;
    drawLives();

    chase = Math.max(chase - PUSH_BACK, 0);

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

/* DODGE EFFECT */

function sparkle() {
    const box = girl.getBoundingClientRect();
    const spark = document.createElement("div");

    spark.className = "spark";
    spark.textContent = "✨";
    spark.style.left =
        box.left + box.width / 2 + "px";
    spark.style.top = box.top + "px";

    document.body.appendChild(spark);

    setTimeout(() => spark.remove(), 700);
}

/* FINISH ATTACK */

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

/* RESULTS */

function showResult(won) {
    setRunning(false);

    girl.classList.remove("jumping", "hurt");

    resultTitle.textContent = won
        ? "YOU WON!"
        : "YOU LOST!";

    resultText.textContent = won
        ? "Townsville is safe again!"
        : "Princess Morbucks escaped!";

    result.classList.add("show");
}

function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    running = false;

    document.body.classList.remove("running");

    if (attack) {
        attack.parts.forEach(part => {
            if (part.el) part.el.remove();
        });
    }

    attack = null;

    princess.classList.remove(
        "running",
        "attacking",
        "charging"
    );

    if (won) {
        girl.style.transition = "left 0.45s ease-in";
        girl.style.left = princessX() - 12 + "%";

        setTimeout(() => showResult(true), 700);
    } else {
        showResult(false);
    }
}
