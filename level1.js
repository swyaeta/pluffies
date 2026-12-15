const GAME_LENGTH = 5 * 60 * 1000;
const START_DELAY = 2000;
const FIRST_ATTACK = 4000;
const ATTACK_EVERY = 5000;
const WINDUP = 500;
const LIVES = 3;

const JUMP_TIME = 650;
const AIR_START = 100;
const AIR_END = 550;

const LASER_TIME = 1400;
const LASER_HIT_AT = 980;
const SHOT_HIT_POINT = 0.78;

const ATTACKS = [
    { type: "laser" },
    { type: "shot", icon: "💰", height: "low",  travel: 1500, spin: 360 },
    { type: "shot", icon: "💎", height: "high", travel: 1300, spin: 360 },
    { type: "shot", icon: "💥", height: "low",  travel: 1700, spin: 0 },
    { type: "shot", icon: "💳", height: "high", travel: 1200, spin: 720 },
    { type: "shot", icon: "🚀", height: "low",  travel: 1100, spin: 0, tilt: -135 }
];

const game = document.querySelector(".game");
const girl = document.getElementById("girl");
const princess = document.getElementById("princess");
const laser = document.getElementById("laser");

const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

const projectile = document.createElement("div");
projectile.className = "projectile";
game.appendChild(projectile);

const livesBox = document.createElement("div");
livesBox.className = "lives";
game.appendChild(livesBox);

let started = false;
let gameOver = false;

let gameTime = 0;
let lastTime = 0;
let lives = LIVES;

let jumpStartedAt = null;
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
        if (i >= lives) heart.className = "lost";
        livesBox.appendChild(heart);
    }
}

drawLives();

setTimeout(() => {
    started = true;
    princess.classList.add("running");
}, START_DELAY);

document.addEventListener("keydown", event => {
    if (event.key === "Enter" && started && !gameOver) {
        event.preventDefault();
        document.body.classList.add("running");
    }
});

document.addEventListener("keyup", event => {
    if (event.key === "Enter") {
        document.body.classList.remove("running");
    }
});

document.addEventListener("keydown", event => {
    if (event.code === "Space" && started && !gameOver) {
        event.preventDefault();
        if (!event.repeat) jump();
    }
});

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
    return jumpStartedAt !== null && gameTime - jumpStartedAt < JUMP_TIME;
}

function isAirborne() {
    if (jumpStartedAt === null) return false;

    const t = gameTime - jumpStartedAt;
    return t >= AIR_START && t <= AIR_END;
}

function play(now) {
    if (!lastTime) lastTime = now;

    const delta = Math.min(now - lastTime, 100);
    lastTime = now;

    if (started && !gameOver) {
        gameTime += delta;

        updateAttack();

        if (!gameOver && gameTime >= GAME_LENGTH) {
            endGame(true);
        }
    }

    requestAnimationFrame(play);
}

requestAnimationFrame(play);

function pickAttack() {
    let pick;

    do {
        pick = ATTACKS[Math.floor(Math.random() * ATTACKS.length)];
    } while (pick === lastAttack);

    lastAttack = pick;
    return pick;
}

function startAttack() {
    const def = pickAttack();

    const progress = gameTime / GAME_LENGTH;
    const speedUp = 1 - 0.35 * progress;

    const isLaser = def.type === "laser";
    const travel = isLaser ? LASER_TIME : Math.round(def.travel * speedUp);
    const hitDelay = isLaser ? LASER_HIT_AT : travel * SHOT_HIT_POINT;

    attack = {
        def: def,
        travel: travel,
        fireAt: gameTime + WINDUP,
        hitAt: gameTime + WINDUP + hitDelay,
        endAt: gameTime + WINDUP + travel + 100,
        fired: false,
        checked: false
    };

    nextAttackAt = gameTime + ATTACK_EVERY;

    princess.classList.remove("running");
    princess.classList.add("attacking");
}

function updateAttack() {
    if (!attack) {
        if (gameTime >= nextAttackAt) startAttack();
        return;
    }

    if (!attack.fired && gameTime >= attack.fireAt) {
        fire();
    }

    if (attack.fired && !attack.checked && gameTime >= attack.hitAt) {
        checkHit();
    }

    if (!gameOver && gameTime >= attack.endAt) {
        finishAttack();
    }
}

function fire() {
    attack.fired = true;

    if (attack.def.type === "laser") {
        laser.className = "laser show";
        return;
    }

    const def = attack.def;

    projectile.textContent = def.icon;
    projectile.style.setProperty("--travel", attack.travel + "ms");
    projectile.style.setProperty("--spin", def.spin + "deg");
    projectile.style.setProperty("--tilt", (def.tilt || 0) + "deg");
    projectile.className = "projectile show " + def.height;
}

function checkHit() {
    attack.checked = true;

    const def = attack.def;
    const jumpOver = def.type === "laser" || def.height === "low";

    const dodged = jumpOver ? isAirborne() : !isAirborne();

    if (!dodged) takeHit();
}

function takeHit() {
    lives--;
    drawLives();

    if (lives <= 0) {
        endGame(false);
        return;
    }

    girl.classList.add("hurt");
    setTimeout(() => girl.classList.remove("hurt"), 700);
}

function finishAttack() {
    laser.className = "laser";
    projectile.className = "projectile";
    attack = null;

    princess.classList.remove("attacking");
    princess.classList.add("running");
}

function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    attack = null;

    document.body.classList.remove("running");
    girl.classList.remove("jumping", "hurt");
    princess.classList.remove("running", "attacking");

    laser.className = "laser";
    projectile.className = "projectile";

    resultTitle.textContent = won
        ? "YOU CAUGHT HER!"
        : "OH NO! YOU LOST!";

    resultText.textContent = won
        ? "Townsville is safe again!"
        : "Princess Morbucks escaped!";

    result.classList.add("show");
}