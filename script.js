
// ========================================
// HTML ELEMENTS
// ========================================

const $ = id => document.getElementById(id);

const world = $("world");
const player = $("player");
const tumbleweed = $("tumbleweed");
const hud = $("hud");

const menu = $("menu");
const intro = $("intro");
const tutorial = $("tutorial");
const controls = $("controls");


// ========================================
// PHYSICS SETTINGS
// ========================================

const speed = 250;
const gravity = 1500;
const jumpForce = 600;

const stiffness = 80;
const damping = 8;
const bounce = 0.35;
const friction = 8;


// ========================================
// GAME STATE
// ========================================

let playing = false;
let started = false;

let x = 100;
let y = 0;
let velocityY = 0;
let grounded = true;

let propX = world.clientWidth * 0.6;
let propY = 0;
let propVX = 0;
let propVY = 0;

let grabbed = false;
let mouseX = 0;
let mouseY = 0;

let grabStartX = 0;
let grabStartY = 0;

const keys = {};
let jumpRequested = false;


// ========================================
// TUTORIAL STATE
// ========================================

// Each action is remembered independently.

const learned = {
    left: false,
    right: false,
    jump: false,
    grab: false,
    mouse: false
};

const lessons = [
    {
        keys: ["A", "D"],
        actions: ["left", "right"],
        title: "LEFT / RIGHT",
        description: "Move in both directions."
    },
    {
        keys: ["SPACE"],
        actions: ["jump"],
        title: "JUMP",
        description: "See how gravity brings you back down."
    },
    {
        keys: ["E"],
        actions: ["grab"],
        title: "GRAB",
        description: "Point at the tumbleweed and press E."
    },
    {
        keys: ["MOUSE"],
        actions: ["mouse"],
        title: "MOVE THE OBJECT",
        description: "Move your cursor while holding the object. Press E again to release it."
    }
];

let lessonIndex = 0;
let transitioning = false;
let tutorialFinished = false;
let earlyAction = false;

let tutorialTimer = null;
let finishTimer = null;


// ========================================
// TUTORIAL LOGIC
// ========================================

function learn(action) {

    if (learned[action] || tutorialFinished) return;

    learned[action] = true;

    const actionLesson = lessons.findIndex(
        lesson => lesson.actions.includes(action)
    );

    // An action was performed before its lesson.
    if (actionLesson > lessonIndex) {
        earlyAction = true;
    }
}

function showLesson() {

    const lesson = lessons[lessonIndex];

    $("tutorialKeys").replaceChildren();

    lesson.keys.forEach((key, index) => {

        const element = document.createElement("kbd");

        element.textContent = key;
        element.dataset.action = lesson.actions[index];

        $("tutorialKeys").appendChild(element);
    });

    $("tutorialTitle").textContent = lesson.title;
    $("tutorialDescription").textContent = lesson.description;

    $("tutorialProgress").textContent =
        `${lessonIndex + 1} / ${lessons.length}`;

    tutorial.classList.remove("hidden", "fade-out");
}

function updateTutorial() {

    if (tutorialFinished || transitioning) return;

    const lesson = lessons[lessonIndex];

    // Visually mark completed keys.

    document.querySelectorAll("#tutorialKeys kbd")
        .forEach(element => {

            element.classList.toggle(
                "completed",
                learned[element.dataset.action]
            );
        });

    // Check whether every required action is complete.

    const complete = lesson.actions.every(
        action => learned[action]
    );

    if (!complete) return;

    transitioning = true;

    // Keep the completed lesson visible briefly.

    tutorialTimer = setTimeout(() => {

        tutorial.classList.add("fade-out");

        tutorialTimer = setTimeout(() => {

            lessonIndex++;

            // Skip lessons the player already completed.

            while (
                lessonIndex < lessons.length &&
                lessons[lessonIndex].actions.every(
                    action => learned[action]
                )
            ) {
                lessonIndex++;
            }

            transitioning = false;

            if (lessonIndex >= lessons.length) {
                finishTutorial();
            } else {
                showLesson();
            }

        }, 250);

    }, 350);
}

function finishTutorial() {

    tutorialFinished = true;

    $("tutorialKeys").replaceChildren();

    $("tutorialTitle").textContent = earlyAction
        ? "Oh wow, you already know!"
        : "Nice. You've got it.";

    $("tutorialDescription").textContent = earlyAction
        ? "Welcome back!"
        : "Now, what else can you do with that object?";

    $("tutorialProgress").textContent = "";

    tutorial.classList.remove("fade-out");

    finishTimer = setTimeout(() => {

        tutorial.classList.add("fade-out");
        intro.classList.add("fade-out");

    }, 3000);
}

function restartTutorial() {

    clearTimeout(tutorialTimer);
    clearTimeout(finishTimer);

    for (const action in learned) {
        learned[action] = false;
    }

    lessonIndex = 0;
    transitioning = false;
    tutorialFinished = false;
    earlyAction = false;

    intro.classList.remove("hidden", "fade-out");

    showLesson();
}


// ========================================
// MENU SYSTEM
// ========================================

function showPanel(panel) {

    ["mainPanel", "optionsPanel", "aboutPanel"]
        .forEach(id => {

            $(id).classList.toggle("hidden", id !== panel);
        });
}

function clearInput() {

    for (const key in keys) {
        keys[key] = false;
    }

    jumpRequested = false;
}

function startGame() {

    playing = true;

    menu.classList.add("hidden");

    if (!started) {

        started = true;
        reset();
        restartTutorial();
    }

    applyOptions();
}

function openMenu() {

    playing = false;

    clearInput();
    releaseProp();

    menu.classList.remove("hidden");

    $("startButton").textContent =
        started ? "Resume" : "Start";

    showPanel("mainPanel");
}

function applyOptions() {

    hud.classList.toggle(
        "hidden",
        !playing || !$("showHud").checked
    );

    controls.classList.toggle(
        "hidden",
        !playing || !$("showControls").checked
    );
}

$("startButton").addEventListener("click", startGame);

$("optionsButton").addEventListener("click", () => {
    showPanel("optionsPanel");
});

$("aboutButton").addEventListener("click", () => {
    showPanel("aboutPanel");
});

document.querySelectorAll(".backButton")
    .forEach(button => {

        button.addEventListener("click", () => {
            showPanel("mainPanel");
        });
    });

$("showHud").addEventListener("change", applyOptions);
$("showControls").addEventListener("change", applyOptions);


// ========================================
// KEYBOARD INPUT
// ========================================

document.addEventListener("keydown", event => {

    if (event.code === "Escape" && !event.repeat) {

        if (playing) {
            openMenu();
            applyOptions();
        } else if (started) {
            startGame();
        }

        return;
    }

    if (!playing) return;

    if (event.code === "Space") {
        event.preventDefault();
    }

    keys[event.code] = true;

    // Prevent repeated toggle actions when holding a key.

    if (event.repeat) return;

    if (event.code === "Space") {
        jumpRequested = true;
    }

    if (event.code === "KeyE") {
        toggleGrab();
    }

    if (event.code === "KeyR") {
        reset();
    }
});

document.addEventListener("keyup", event => {
    keys[event.code] = false;
});

window.addEventListener("blur", () => {

    clearInput();
    releaseProp();
});


// ========================================
// MOUSE AND GRABBING
// ========================================

document.addEventListener("mousemove", event => {

    const rect = world.getBoundingClientRect();

    mouseX = event.clientX - rect.left;

    mouseY = rect.bottom
           - event.clientY
           - world.clientHeight * 0.2;
});

function isTargeted() {

    const centerX = propX + tumbleweed.offsetWidth / 2;
    const centerY = propY + tumbleweed.offsetHeight / 2;

    const distance = Math.hypot(
        mouseX - centerX,
        mouseY - centerY
    );

    return distance < 65;
}

function toggleGrab() {

    if (grabbed) {
        releaseProp();
        return;
    }

    if (!isTargeted()) return;

    grabbed = true;

    grabStartX = mouseX;
    grabStartY = mouseY;

    tumbleweed.classList.add("grabbed");

    learn("grab");
}

function releaseProp() {

    grabbed = false;

    tumbleweed.classList.remove("grabbed");
}


// ========================================
// PLAYER PHYSICS
// ========================================

function updatePlayer(dt) {

    const previousX = x;

    if (keys["KeyA"]) {
        x -= speed * dt;
    }

    if (keys["KeyD"]) {
        x += speed * dt;
    }

    x = Math.max(
        0,
        Math.min(x, world.clientWidth - player.offsetWidth)
    );

    if (x < previousX) learn("left");
    if (x > previousX) learn("right");

    if (jumpRequested && grounded) {

        velocityY = jumpForce;
        grounded = false;

        learn("jump");
    }

    jumpRequested = false;

    velocityY -= gravity * dt;
    y += velocityY * dt;

    if (y <= 0) {

        y = 0;
        velocityY = 0;
        grounded = true;
    }
}


// ========================================
// PROP PHYSICS
// ========================================

function updateProp(dt) {

    if (grabbed) {

        const targetX =
            mouseX - tumbleweed.offsetWidth / 2;

        const targetY =
            mouseY - tumbleweed.offsetHeight / 2;

        propVX += (targetX - propX) * stiffness * dt;
        propVY += (targetY - propY) * stiffness * dt;

        propVX *= Math.exp(-damping * dt);
        propVY *= Math.exp(-damping * dt);

        const mouseTravel = Math.hypot(
            mouseX - grabStartX,
            mouseY - grabStartY
        );

        if (mouseTravel > 80) {
            learn("mouse");
        }
    }

    propVY -= gravity * dt;

    propX += propVX * dt;
    propY += propVY * dt;

    if (propY < 0) {

        propY = 0;
        propVY *= -bounce;
        propVX *= Math.exp(-friction * dt);

        if (Math.abs(propVY) < 30) {
            propVY = 0;
        }
    }

    const maxX =
        world.clientWidth - tumbleweed.offsetWidth;

    if (propX < 0) {

        propX = 0;
        propVX = Math.abs(propVX) * bounce;
    }

    if (propX > maxX) {

        propX = maxX;
        propVX = -Math.abs(propVX) * bounce;
    }

    const maxY =
        world.clientHeight * 0.8 - tumbleweed.offsetHeight;

    if (propY > maxY) {

        propY = maxY;
        propVY = -Math.abs(propVY) * bounce;
    }
}


// ========================================
// RENDERING
// ========================================

function render() {

    player.style.left = x + "px";
    player.style.bottom = `calc(20% + ${y}px)`;

    tumbleweed.style.left = propX + "px";
    tumbleweed.style.bottom = `calc(20% + ${propY}px)`;

    tumbleweed.classList.toggle(
        "targeted",
        playing && !grabbed && isTargeted()
    );

    const propSpeed = Math.hypot(propVX, propVY);

    hud.textContent =
        `PLAYER X: ${x.toFixed(2)}\n` +
        `PLAYER Y: ${y.toFixed(2)}\n` +
        `PROP SPEED: ${propSpeed.toFixed(1)} px/s\n` +
        `GRABBED: ${grabbed}`;
}


// ========================================
// RESET
// ========================================

function reset() {

    x = 100;
    y = 0;
    velocityY = 0;
    grounded = true;

    propX = world.clientWidth * 0.6;
    propY = 0;
    propVX = 0;
    propVY = 0;

    releaseProp();
}


// ========================================
// MAIN GAME LOOP
// ========================================

let lastTime = performance.now();

function update(time) {

    const dt = Math.min(
        (time - lastTime) / 1000,
        0.033
    );

    lastTime = time;

    if (playing) {

        updatePlayer(dt);
        updateProp(dt);
        updateTutorial();
    }

    render();

    requestAnimationFrame(update);
}

applyOptions();
requestAnimationFrame(update);
