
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

function showGirl() {
    const girl = girls[currentGirl];

    // this chnges the character
    girlImage.src = girl.image;
    girlImage.alt = girl.name;

    // this chnages the bg
    document.body.className = girl.background;

    // this changes as girl chnages
    description.textContent = girl.description;
}

// this is for the rigt button
document.getElementById("switch2").addEventListener("click", () => {
    currentGirl = (currentGirl + 1) % girls.length;
    showGirl();
});

// Left this is for the left button
document.getElementById("switch1").addEventListener("click", () => {
    currentGirl = (currentGirl - 1 + girls.length) % girls.length;
    showGirl();
});

showGirl();