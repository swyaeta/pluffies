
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

// Get the selected level from the URL
const params = new URLSearchParams(window.location.search);
const selectedLevel = params.get("level");

function showGirl() {
    const girl = girls[currentGirl];

    // this changes the character
    girlImage.src = girl.image;
    girlImage.alt = girl.name;

    // this changes the bg
    document.body.className = girl.background;

    // this changes as girl changes
    description.textContent = girl.description;
}

// this is for the right button
document.getElementById("switch2").addEventListener("click", () => {
    currentGirl = (currentGirl + 1) % girls.length;
    showGirl();
});

// this is for the left button
document.getElementById("switch1").addEventListener("click", () => {
    currentGirl = (currentGirl - 1 + girls.length) % girls.length;
    showGirl();
});

// this is for the GO button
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

    window.location.href =
        `${destination}?character=${selectedGirl}`;
});

showGirl();
