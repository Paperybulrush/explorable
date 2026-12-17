
// ========================================
// HTML ELEMENTS
// ========================================

const world = document.getElementById("world");
const player = document.getElementById("player");
const tumbleweed = document.getElementById("tumbleweed");
const hud = document.getElementById("hud");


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
// PLAYER STATE
// ========================================

let x = 100;
let y = 0;
let velocityY = 0;
let grounded = true;


// ========================================
// PROP STATE
// ========================================

let propX = world.clientWidth * 0.6;
let propY = 0;

let propVX = 0;
let propVY = 0;

let grabbed = false;

let mouseX = 0;
let mouseY = 0;


// ========================================
// KEYBOARD INPUT
// ========================================

const keys = {};

document.addEventListener("keydown", event => {

    if (event.code === "Space") {
        event.preventDefault();
    }

    keys[event.code] = true;

    if (event.code === "KeyR") {
        reset();
    }
});

document.addEventListener("keyup", event => {
    keys[event.code] = false;
});


// ========================================
// MOUSE INPUT
// ========================================

tumbleweed.addEventListener("mousedown", event => {

    if (event.button !== 0) return;

    grabbed = true;

    tumbleweed.classList.add("grabbed");

    updateMouse(event);
    event.preventDefault();
});

document.addEventListener("mousemove", updateMouse);

document.addEventListener("mouseup", releaseProp);

window.addEventListener("blur", () => {

    releaseProp();

    for (const key in keys) {
        keys[key] = false;
    }
});

function releaseProp() {
    grabbed = false;
    tumbleweed.classList.remove("grabbed");
}

function updateMouse(event) {

    const rect = world.getBoundingClientRect();

    mouseX = event.clientX - rect.left;

    mouseY = rect.bottom
           - event.clientY
           - world.clientHeight * 0.2;
}


// ========================================
// PLAYER PHYSICS
// ========================================

function updatePlayer(dt) {

    if (keys["KeyA"]) {
        x -= speed * dt;
    }

    if (keys["KeyD"]) {
        x += speed * dt;
    }

    if (keys["Space"] && grounded) {

        velocityY = jumpForce;
        grounded = false;

        keys["Space"] = false;
    }

    velocityY -= gravity * dt;
    y += velocityY * dt;

    // Ground collision

    if (y <= 0) {

        y = 0;
        velocityY = 0;
        grounded = true;
    }

    // Screen boundaries

    x = Math.max(
        0,
        Math.min(
            x,
            world.clientWidth - player.offsetWidth
        )
    );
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

        // Spring acceleration

        propVX += (targetX - propX) * stiffness * dt;
        propVY += (targetY - propY) * stiffness * dt;

        // Damping

        propVX *= Math.exp(-damping * dt);
        propVY *= Math.exp(-damping * dt);
    }

    // Gravity

    propVY -= gravity * dt;

    // Integrate position

    propX += propVX * dt;
    propY += propVY * dt;

    // Ground collision

    if (propY < 0) {

        propY = 0;
        propVY *= -bounce;

        propVX *= Math.exp(-friction * dt);

        if (Math.abs(propVY) < 30) {
            propVY = 0;
        }
    }

    // Horizontal boundaries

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

    // Ceiling collision

    const maxY =
        world.clientHeight * 0.8
        - tumbleweed.offsetHeight;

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

    updatePlayer(dt);
    updateProp(dt);
    render();

    requestAnimationFrame(update);
}

requestAnimationFrame(update);
