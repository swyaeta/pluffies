
const girl = document.getElementById("girl");
const fuzzy = document.getElementById("fuzzy");
const start = document.getElementById("start");
const attack = document.getElementById("attack");
const magic = document.getElementById("magic");
const result = document.getElementById("result");
const resultTitle = document.getElementById("resultTitle");
const resultText = document.getElementById("resultText");

let lives = 3;
let fuzzyHits = 0;
let jumping = false;
let attacking = false;
let gameOver = false;
let gameStarted = false;

const livesBox = document.createElement("div");
livesBox.id = "lives";
livesBox.textContent = "❤️ ❤️ ❤️";
document.querySelector(".play").appendChild(livesBox);

const healthBox = document.createElement("div");
healthBox.id = "fuzzyHealth";
healthBox.textContent = "FUZZY: 5";
document.querySelector(".play").appendChild(healthBox);



setTimeout(() => {
    start.style.display = "none";
    gameStarted = true;
}, 3000);



function updateLives() {
    livesBox.textContent = "❤️ ".repeat(lives);
}



function girlAttack() {
    if (attacking || gameOver || !gameStarted) return;

    attacking = true;

    girl.style.animation = "girlAttack 0.4s";

    attack.textContent = "💥";
    attack.style.display = "block";
    attack.style.left = "28%";
    attack.style.bottom = "35%";

    attack.animate([
        { left: "28%", opacity: 1 },
        { left: "75%", opacity: 0 }
    ], {
        duration: 500,
        fill: "forwards"
    });

    fuzzyHits++;
    healthBox.textContent = "FUZZY: " + (5 - fuzzyHits);

    fuzzy.style.animation = "fuzzyHit 0.4s";

    setTimeout(() => {
        attack.style.display = "none";
        girl.style.animation = "";
        fuzzy.style.animation = "";

        attacking = false;

        if (fuzzyHits >= 5) {
            endGame(true);
        }
    }, 600);
}



function jump() {
    if (jumping || gameOver || !gameStarted) return;

    jumping = true;
    girl.style.animation = "jump 0.7s";

    setTimeout(() => {
        girl.style.animation = "";
        jumping = false;
    }, 700);
}


function fuzzyAttack() {
    if (gameOver || !gameStarted) return;

    magic.textContent = "⚠️";
    magic.style.display = "block";
    magic.style.right = "27%";
    magic.style.bottom = "30%";

    magic.animate([
        { right: "27%", opacity: 1 },
        { right: "70%", opacity: 1 }
    ], {
        duration: 1200,
        fill: "forwards"
    });

    setTimeout(() => {
        if (gameOver) return;

        if (!jumping) {
            lives--;
            updateLives();

            girl.style.animation = "fuzzyHit 0.4s";

            setTimeout(() => {
                girl.style.animation = "";
            }, 400);

            if (lives <= 0) {
                endGame(false);
            }
        }

        magic.style.display = "none";
    }, 1200);
}



function endGame(won) {
    if (gameOver) return;

    gameOver = true;
    result.style.display = "flex";

    if (won) {
        resultTitle.textContent = "YOU WON!";
        resultText.textContent = "Fuzzy has lost his hill!";
    } else {
        resultTitle.textContent = "GAME OVER!";
        resultText.textContent = "Fuzzy won this round!";
    }
}



document.addEventListener("keydown", (e) => {
    if (gameOver) return;

    if (e.code === "Enter") {
        e.preventDefault();

        if (!e.repeat) {
            girlAttack();
        }
    }

    if (e.code === "Space") {
        e.preventDefault();

        if (!e.repeat) {
            jump();
        }
    }
});



setInterval(() => {
    fuzzyAttack();
}, 3500);
