
/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {

    // ========================================
    // A. IMAGE ASSETS
    // Replace these paths with your PNG files.
    // Leave unchanged to use Canvas graphics.
    // ========================================

    assets: {
        runner: "assets/runner.png",
        obstacle1: "assets/obstacle1.png",
        obstacle2: "assets/obstacle2.png",
        background: "assets/background.png",
        doodad1: "assets/doodad1.png",
        doodad2: "assets/doodad2.png"
    },


    // ========================================
    // B. RUNNER
    // ========================================

    runner: {
        x: 115,
        yOffset: 0,
        maxWidth: 152,
        maxHeight: 200,
        imageOffsetX: 0,
        imageOffsetY: 20,
        jumpStrength: 700,
        gravity: 1750,
        hitboxPaddingX: 40,
        hitboxPaddingY: 40
    },


    // ========================================
    // C. OBSTACLE 1
    // Music band
    // ========================================

    obstacle1: {
        maxWidth: 200,
        maxHeight: 130,
        imageOffsetX: 0,
        imageOffsetY: 20,
        groundOffset: 0,
        hitboxPaddingX: 30,
        hitboxPaddingY: 50
    },


    // ========================================
    // D. OBSTACLE 2
    // Video screens
    // ========================================

    obstacle2: {
        maxWidth: 130,
        maxHeight: 126,
        imageOffsetX: 0,
        imageOffsetY: 20,
        groundOffset: 0,
        hitboxPaddingX: 40,
        hitboxPaddingY: 40
    },


    // ========================================
    // E. BACKGROUND
    // ========================================

    background: {
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        scrollSpeed: 0.12,
        fallbackColor: "#dceeff",
        alignment: "center"
    },


    // ========================================
    // F. DOODAD 1
    // Coffee cups and energy drinks
    // ========================================

    doodad1: {
        x: 0,
        y: 355,
        maxWidth: 35,
        maxHeight: 35,
        imageOffsetX: 0,
        imageOffsetY: 0,
        repeat: true,
        spacing: 125,
        scrollSpeed: 0.85
    },


    // ========================================
    // G. DOODAD 2
    // Flying papers and reminders
    // ========================================

    doodad2: {
        x: 40,
        y: 265,
        maxWidth: 42,
        maxHeight: 38,
        imageOffsetX: 0,
        imageOffsetY: 0,
        repeat: true,
        spacing: 215,
        scrollSpeed: 0.55
    },


    // ========================================
    // H. GAMEPLAY
    // ========================================

    gameplay: {
        startingSpeed: 340,
        maxSpeed: 720,
        difficultyIncrease: 12,
        minObstacleSpacing: 360,
        maxObstacleSpacing: 570
    },


    // ========================================
    // I. DEBUG - HITBOX VISUALIZATION
    // ========================================

    debug: {
        showHitboxes: false,
        runnerHitboxColor: "#00FF00",
        obstacleHitboxColor: "#FF0000",
        hitboxLineWidth: 2
    }

};


/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */


/* ============================================
   1. HTML ELEMENTS AND CANVAS
   ============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const assetStatus = document.getElementById("assetStatus");

if (!canvas || !ctx) {
    throw new Error("Deadline Dash: Game Canvas could not be initialized.");
}


/* ============================================
   2. GAME DIMENSIONS AND SETTINGS
   ============================================ */

const GAME_WIDTH = 960;
const GAME_HEIGHT = 450;

const GROUND_Y = 390;

const START_BUTTON_TEXT =
    startButton.getAttribute("data-start-text") || "Start Game";

const RESTART_BUTTON_TEXT =
    startButton.getAttribute("data-restart-text") || "Restart Game";

const STORAGE_KEY = "deadlineDashHighScore";


// Maintain the logical Canvas resolution.
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;


/* ============================================
   3. GAME STATE
   ============================================ */

let gameState = "ready";

let score = 0;
let highScore = loadHighScore();

let gameSpeed = CONFIG.gameplay.startingSpeed;

let lastFrameTime = 0;
let animationFrameId = null;

let elapsedTime = 0;
let nextObstacleDistance = 450;

let backgroundOffset = 0;

let doodad1Offset = 0;
let doodad2Offset = 0;

let runnerAnimationTime = 0;


/* ============================================
   4. ASSET STORAGE
   ============================================ */

const assetNames = [
    "runner",
    "obstacle1",
    "obstacle2",
    "background",
    "doodad1",
    "doodad2"
];

const images = {};

const imageLoaded = {};

// Track failed and successfully loaded images.
let loadedCount = 0;
let failedCount = 0;


/* ============================================
   5. IMAGE LOADING
   ============================================ */

function loadImages() {

    assetNames.forEach(name => {

        const image = new Image();

        images[name] = image;
        imageLoaded[name] = false;

        image.onload = () => {

            imageLoaded[name] = true;

            loadedCount++;

            updateAssetStatus();

        };

        image.onerror = () => {

            imageLoaded[name] = false;

            failedCount++;

            updateAssetStatus();

        };

        image.src = CONFIG.assets[name];

    });

}


function updateAssetStatus() {

    const total = assetNames.length;
    const finished = loadedCount + failedCount;

    if (finished < total) {

        assetStatus.textContent =
            `Loading images: ${finished}/${total}. Canvas graphics are available as fallback.`;

    } else {

        assetStatus.textContent =
            `Game ready! ${loadedCount} PNG asset(s) loaded. ${failedCount} fallback graphic(s) in use.`;

    }

}


/* ============================================
   6. HIGH SCORE STORAGE
   ============================================ */

function loadHighScore() {

    try {

        const savedScore = localStorage.getItem(STORAGE_KEY);

        return Math.max(0, Number(savedScore) || 0);

    } catch (error) {

        return 0;

    }

}


function saveHighScore() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            String(Math.floor(highScore))
        );

    } catch (error) {

        // The game continues even if storage is unavailable.

    }

}


function updateScoreDisplay() {

    scoreDisplay.textContent = Math.floor(score);
    highScoreDisplay.textContent = Math.floor(highScore);

}


/* ============================================
   7. IMAGE DIMENSION CALCULATIONS
   ============================================ */

// Fit an image inside its maximum dimensions
// without stretching its original aspect ratio.

function getImageDimensions(name, maxWidth, maxHeight) {

    const image = images[name];

    if (
        image &&
        imageLoaded[name] &&
        image.naturalWidth > 0 &&
        image.naturalHeight > 0
    ) {

        const ratio = Math.min(
            maxWidth / image.naturalWidth,
            maxHeight / image.naturalHeight
        );

        return {
            width: image.naturalWidth * ratio,
            height: image.naturalHeight * ratio
        };

    }

    // Fallback graphics use the configured dimensions.
    return {
        width: maxWidth,
        height: maxHeight
    };

}


// Bottom-center anchor positioning.
// Offsets are applied to the rendered position.

function getBottomCenterPosition(
    x,
    bottomY,
    width,
    height,
    offsetX,
    offsetY
) {

    return {
        x: x - width / 2 + offsetX,
        y: bottomY - height + offsetY,
        width: width,
        height: height
    };

}


// Top-left anchor positioning for doodads.

function getTopLeftPosition(
    x,
    y,
    width,
    height,
    offsetX,
    offsetY
) {

    return {
        x: x + offsetX,
        y: y + offsetY,
        width: width,
        height: height
    };

}


/* ============================================
   8. RUNNER OBJECT
   ============================================ */

const runner = {

    x: CONFIG.runner.x,

    y: GROUND_Y,

    velocityY: 0,

    width: 0,
    height: 0,

    grounded: true,

    animationTime: 0

};


function updateRunnerDimensions() {

    const dimensions = getImageDimensions(
        "runner",
        CONFIG.runner.maxWidth,
        CONFIG.runner.maxHeight
    );

    runner.width = dimensions.width;
    runner.height = dimensions.height;

}


function getRunnerPosition() {

    return getBottomCenterPosition(
        runner.x,
        runner.y + CONFIG.runner.yOffset,
        runner.width,
        runner.height,
        CONFIG.runner.imageOffsetX,
        CONFIG.runner.imageOffsetY
    );

}


// The actual collision hitbox.
// Padding reduces the collision area.

function getRunnerHitbox() {

    const position = getRunnerPosition();

    const paddingX = Math.min(
        CONFIG.runner.hitboxPaddingX,
        position.width / 2
    );

    const paddingY = Math.min(
        CONFIG.runner.hitboxPaddingY,
        position.height / 2
    );

    return {
        x: position.x + paddingX,
        y: position.y + paddingY,
        width: position.width - paddingX * 2,
        height: position.height - paddingY * 2
    };

}


/* ============================================
   9. OBSTACLE OBJECTS
   ============================================ */

let obstacles = [];


function createObstacle(name) {

    const settings = CONFIG[name];

    const dimensions = getImageDimensions(
        name,
        settings.maxWidth,
        settings.maxHeight
    );

    return {

        name: name,

        x: GAME_WIDTH + dimensions.width,

        width: dimensions.width,
        height: dimensions.height,

        passed: false

    };

}


function getObstaclePosition(obstacle) {

    const settings = CONFIG[obstacle.name];

    return getBottomCenterPosition(
        obstacle.x,
        GROUND_Y - settings.groundOffset,
        obstacle.width,
        obstacle.height,
        settings.imageOffsetX,
        settings.imageOffsetY
    );

}



function getObstacleHitbox(obstacle) {

    const position = getObstaclePosition(obstacle);
    const settings = CONFIG[obstacle.name];

    // Padding must not exceed half the obstacle's dimensions.
    const paddingX = Math.min(
        settings.hitboxPaddingX,
        position.width / 2
    );

    const paddingY = Math.min(
        settings.hitboxPaddingY,
        position.height / 2
    );

    return {
        x: position.x + paddingX,
        y: position.y + paddingY,
        width: Math.max(0, position.width - paddingX * 2),
        height: Math.max(0, position.height - paddingY * 2)
    };
}



/* ============================================
   10. COLLISION DETECTION
   ============================================ */

function checkCollision(rectA, rectB) {

    return (

        rectA.x < rectB.x + rectB.width &&
        rectA.x + rectA.width > rectB.x &&
        rectA.y < rectB.y + rectB.height &&
        rectA.y + rectA.height > rectB.y

    );

}


function checkGameCollisions() {

    const runnerHitbox = getRunnerHitbox();

    for (const obstacle of obstacles) {

        const obstacleHitbox = getObstacleHitbox(obstacle);

        if (checkCollision(runnerHitbox, obstacleHitbox)) {

            endGame();

            return;

        }

    }

}


/* ============================================
   11. JUMPING AND GRAVITY
   ============================================ */

function jump() {

    if (gameState !== "playing") {
        return;
    }

    // Prevent double jumping.
    if (!runner.grounded) {
        return;
    }

    runner.velocityY = -CONFIG.runner.jumpStrength;

    runner.grounded = false;

}


function updateRunner(deltaTime) {

    if (runner.grounded) {

        runner.animationTime += deltaTime;

        return;

    }

    runner.velocityY += CONFIG.runner.gravity * deltaTime;

    runner.y += runner.velocityY * deltaTime;

    // Prevent falling through the ground.
    if (runner.y >= GROUND_Y) {

        runner.y = GROUND_Y;

        runner.velocityY = 0;

        runner.grounded = true;

    }

}


/* ============================================
   12. OBSTACLE GENERATION
   ============================================ */

function scheduleNextObstacle() {

    const minimum = CONFIG.gameplay.minObstacleSpacing;
    const maximum = CONFIG.gameplay.maxObstacleSpacing;

    nextObstacleDistance =
        minimum + Math.random() * (maximum - minimum);

}


function generateObstacle() {

    // Randomly choose between the two obstacles.
    const name = Math.random() < 0.5
        ? "obstacle1"
        : "obstacle2";

    obstacles.push(createObstacle(name));

    scheduleNextObstacle();

}


function updateObstacles(deltaTime) {

    const movement = gameSpeed * deltaTime;

    nextObstacleDistance -= movement;

    if (nextObstacleDistance <= 0) {

        generateObstacle();

    }

    obstacles.forEach(obstacle => {

        obstacle.x -= movement;

        // Award points once when an obstacle is passed.
        if (
            !obstacle.passed &&
            obstacle.x + obstacle.width / 2 < runner.x
        ) {

            obstacle.passed = true;

            score += 10;

        }

    });

    // Remove obstacles outside the Canvas.
    obstacles = obstacles.filter(obstacle => {

        return obstacle.x + obstacle.width > -50;

    });

}


/* ============================================
   13. DIFFICULTY PROGRESSION
   ============================================ */

function updateDifficulty(deltaTime) {

    elapsedTime += deltaTime;

    gameSpeed = Math.min(
        CONFIG.gameplay.startingSpeed +
        elapsedTime * CONFIG.gameplay.difficultyIncrease,

        CONFIG.gameplay.maxSpeed
    );

}


/* ============================================
   14. BACKGROUND IMAGE POSITIONING
   ============================================ */

function drawBackgroundImage() {

    const image = images.background;

    if (
        !image ||
        !imageLoaded.background ||
        image.naturalWidth <= 0
    ) {

        return false;

    }

    const settings = CONFIG.background;

    // Cover-style scaling without distortion.
    const scale = Math.max(
        GAME_WIDTH / image.naturalWidth,
        GAME_HEIGHT / image.naturalHeight
    ) * settings.scale;

    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;

    let y = settings.offsetY;

    if (settings.alignment === "top") {

        y += 0;

    } else if (settings.alignment === "bottom") {

        y += GAME_HEIGHT - height;

    } else {

        y += (GAME_HEIGHT - height) / 2;

    }

    const x = settings.offsetX;

    // Tile the background horizontally for continuous scrolling.
    const offset = backgroundOffset % width;

    const firstX = x - offset;

    for (
        let drawX = firstX - width;
        drawX < GAME_WIDTH;
        drawX += width
    ) {

        ctx.drawImage(
            image,
            drawX,
            y,
            width,
            height
        );

    }

    return true;

}


/* ============================================
   15. FALLBACK BACKGROUND GRAPHICS
   ============================================ */

function drawFallbackBackground() {

    ctx.fillStyle = CONFIG.background.fallbackColor;

    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Office windows.
    const windowWidth = 175;
    const windowHeight = 115;

    const windowOffset = (backgroundOffset * 0.25) % 210;

    for (
        let x = -windowWidth - windowOffset;
        x < GAME_WIDTH;
        x += 210
    ) {

        ctx.fillStyle = "#b9e0fa";

        ctx.fillRect(
            x,
            30,
            windowWidth,
            windowHeight
        );

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;

        ctx.strokeRect(
            x,
            30,
            windowWidth,
            windowHeight
        );

        ctx.beginPath();
        ctx.moveTo(x + windowWidth / 2, 30);
        ctx.lineTo(x + windowWidth / 2, 145);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, 87);
        ctx.lineTo(x + windowWidth, 87);
        ctx.stroke();

    }

    // Office wall.
    ctx.fillStyle = "#eaf4fc";
    ctx.fillRect(0, 150, GAME_WIDTH, 190);

    // Desks and computers.
    const deskOffset = (backgroundOffset * 0.35) % 300;

    for (
        let x = -300 - deskOffset;
        x < GAME_WIDTH;
        x += 300
    ) {

        // Computer monitor.
        ctx.fillStyle = "#425c75";
        ctx.fillRect(x + 45, 205, 75, 48);

        ctx.fillStyle = "#76b9e5";
        ctx.fillRect(x + 50, 210, 65, 38);

        // Monitor stand.
        ctx.fillStyle = "#647b91";
        ctx.fillRect(x + 79, 253, 8, 15);

        // Desk surface.
        ctx.fillStyle = "#bd895d";
        ctx.fillRect(x, 270, 215, 12);

        // Desk legs.
        ctx.fillStyle = "#805b42";
        ctx.fillRect(x + 15, 282, 9, 75);
        ctx.fillRect(x + 190, 282, 9, 75);

        // Paper pile.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x + 145, 252, 38, 5);
        ctx.fillRect(x + 148, 247, 38, 5);

        // Office chair.
        ctx.fillStyle = "#536c89";
        ctx.fillRect(x + 235, 275, 30, 48);

        ctx.fillStyle = "#344c68";
        ctx.fillRect(x + 241, 323, 18, 32);

    }

    // Office floor.
    ctx.fillStyle = "#c7d7e6";
    ctx.fillRect(0, 340, GAME_WIDTH, 110);

}


/* ============================================
   16. BACKGROUND UPDATE AND RENDERING
   ============================================ */

function updateBackground(deltaTime) {

    backgroundOffset +=
        gameSpeed *
        CONFIG.background.scrollSpeed *
        deltaTime;

}


function drawBackground() {

    const imageDrawn = drawBackgroundImage();

    if (!imageDrawn) {

        drawFallbackBackground();

    }

}


/* ============================================
   17. DOODAD UPDATE
   ============================================ */

function updateDoodads(deltaTime) {

    doodad1Offset +=
        gameSpeed *
        CONFIG.doodad1.scrollSpeed *
        deltaTime;

    doodad2Offset +=
        gameSpeed *
        CONFIG.doodad2.scrollSpeed *
        deltaTime;

}


/* ============================================
   18. DOODAD IMAGE DRAWING
   ============================================ */

function drawDoodadImage(name, position) {

    if (imageLoaded[name]) {

        ctx.drawImage(
            images[name],
            position.x,
            position.y,
            position.width,
            position.height
        );

        return true;

    }

    return false;

}


/* ============================================
   19. FALLBACK DOODAD 1
   Coffee Cups and Energy Drinks
   ============================================ */

function drawFallbackDoodad1(position) {

    const x = position.x;
    const y = position.y;

    // Cup body.
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + 28, y + 5);
    ctx.lineTo(x + 25, y + 29);
    ctx.lineTo(x + 8, y + 29);
    ctx.closePath();
    ctx.fill();

    // Cup outline.
    ctx.strokeStyle = "#8b5a3c";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Coffee.
    ctx.fillStyle = "#70452e";
    ctx.fillRect(x + 8, y + 7, 17, 4);

    // Cup sleeve.
    ctx.fillStyle = "#ff8c42";
    ctx.fillRect(x + 7, y + 15, 19, 7);

    // Handle.
    ctx.strokeStyle = "#8b5a3c";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(x + 28, y + 15, 6, -1.2, 1.2);
    ctx.stroke();

    // Steam.
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(x + 12, y + 1);
    ctx.lineTo(x + 10, y - 4);

    ctx.moveTo(x + 20, y + 1);
    ctx.lineTo(x + 22, y - 4);

    ctx.stroke();

}


/* ============================================
   20. FALLBACK DOODAD 2
   Flying Papers and Reminders
   ============================================ */

function drawFallbackDoodad2(position) {

    const x = position.x;
    const y = position.y;

    // Paper.
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.moveTo(x + 4, y + 3);
    ctx.lineTo(x + 35, y);
    ctx.lineTo(x + 39, y + 30);
    ctx.lineTo(x + 8, y + 35);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#9eb7ca";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Writing lines.
    ctx.strokeStyle = "#6c9dc4";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(x + 11, y + 10);
    ctx.lineTo(x + 30, y + 8);

    ctx.moveTo(x + 12, y + 17);
    ctx.lineTo(x + 31, y + 15);

    ctx.moveTo(x + 13, y + 24);
    ctx.lineTo(x + 26, y + 22);

    ctx.stroke();

    // Urgent reminder.
    ctx.fillStyle = "#ff8c42";

    ctx.beginPath();
    ctx.arc(x + 30, y + 4, 5, 0, Math.PI * 2);
    ctx.fill();

}


/* ============================================
   21. DOODAD RENDERING
   ============================================ */

function drawDoodad(name) {

    const settings = CONFIG[name];

    const dimensions = getImageDimensions(
        name,
        settings.maxWidth,
        settings.maxHeight
    );

    const offset = name === "doodad1"
        ? doodad1Offset
        : doodad2Offset;

    const spacing = settings.spacing;

    const step = dimensions.width + spacing;

    function drawAt(x) {

        const position = getTopLeftPosition(
            x,
            settings.y,
            dimensions.width,
            dimensions.height,
            settings.imageOffsetX,
            settings.imageOffsetY
        );

        if (!drawDoodadImage(name, position)) {

            if (name === "doodad1") {

                drawFallbackDoodad1(position);

            } else {

                drawFallbackDoodad2(position);

            }

        }

    }

    if (!settings.repeat) {

        drawAt(settings.x - offset);

        return;

    }

    // A zero spacing value makes repeated graphics touch.
    // A tiny positive minimum prevents division by zero.
    const safeStep = Math.max(step, 1);

    const scrollOffset = offset % safeStep;

    const firstX = settings.x - scrollOffset;

    for (
        let x = firstX - safeStep;
        x < GAME_WIDTH;
        x += safeStep
    ) {

        drawAt(x);

    }

}


function drawDoodads() {

    drawDoodad("doodad1");
    drawDoodad("doodad2");

}


/* ============================================
   22. FALLBACK RUNNER GRAPHIC
   Office Employee
   ============================================ */

function drawFallbackRunner(position) {

    const x = position.x;
    const y = position.y;

    const width = position.width;
    const height = position.height;

    const center = x + width / 2;

    // Simple running animation.
    const running = runner.grounded;

    const swing = running
        ? Math.sin(runner.animationTime * 15) * 5
        : 0;

    // Legs.
    ctx.strokeStyle = "#263c58";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    ctx.beginPath();

    ctx.moveTo(center - 9, y + height - 29);
    ctx.lineTo(center - 13 + swing, y + height - 9);

    ctx.moveTo(center + 9, y + height - 29);
    ctx.lineTo(center + 13 - swing, y + height - 9);

    ctx.stroke();

    // Shoes.
    ctx.fillStyle = "#263c58";

    ctx.fillRect(
        center - 22 + swing,
        y + height - 10,
        17,
        7
    );

    ctx.fillRect(
        center + 5 - swing,
        y + height - 10,
        17,
        7
    );

    // Body / shirt.
    ctx.fillStyle = "#2878c8";

    ctx.beginPath();
    ctx.roundRect(
        center - 17,
        y + 33,
        34,
        35,
        7
    );
    ctx.fill();

    // Shirt collar.
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.moveTo(center - 7, y + 34);
    ctx.lineTo(center, y + 44);
    ctx.lineTo(center + 7, y + 34);
    ctx.closePath();
    ctx.fill();

    // Tie.
    ctx.fillStyle = "#e34b4b";

    ctx.beginPath();
    ctx.moveTo(center - 3, y + 43);
    ctx.lineTo(center + 3, y + 43);
    ctx.lineTo(center + 2, y + 59);
    ctx.lineTo(center, y + 63);
    ctx.lineTo(center - 2, y + 59);
    ctx.closePath();
    ctx.fill();

    // Arms.
    ctx.strokeStyle = "#f2bd91";
    ctx.lineWidth = 6;

    ctx.beginPath();

    ctx.moveTo(center - 14, y + 42);
    ctx.lineTo(center - 25, y + 53 + swing);

    ctx.moveTo(center + 14, y + 42);
    ctx.lineTo(center + 24, y + 51 - swing);

    ctx.stroke();

    // Head.
    ctx.fillStyle = "#f2bd91";

    ctx.beginPath();
    ctx.arc(center, y + 21, 17, 0, Math.PI * 2);
    ctx.fill();

    // Hair.
    ctx.fillStyle = "#42332d";

    ctx.beginPath();
    ctx.arc(center, y + 14, 17, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(center - 16, y + 13, 6, 8);

    // Eyes.
    ctx.fillStyle = "#263c58";

    ctx.beginPath();
    ctx.arc(center - 6, y + 22, 1.7, 0, Math.PI * 2);
    ctx.arc(center + 6, y + 22, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Tired expression.
    ctx.strokeStyle = "#9b5e4b";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(center - 4, y + 29);
    ctx.quadraticCurveTo(center, y + 27, center + 4, y + 29);
    ctx.stroke();

    // Laptop.
    ctx.fillStyle = "#586e83";

    ctx.fillRect(
        center - 30,
        y + 51,
        19,
        13
    );

    ctx.fillStyle = "#a9d7f2";

    ctx.fillRect(
        center - 28,
        y + 53,
        15,
        8
    );

    // Coffee cup.
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        center + 21,
        y + 46,
        9,
        14
    );

    ctx.fillStyle = "#8b5a3c";

    ctx.fillRect(
        center + 22,
        y + 47,
        7,
        3
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(center + 30, y + 49);
    ctx.lineTo(center + 34, y + 49);
    ctx.stroke();

    // Small document.
    ctx.fillStyle = "#fff3c4";

    ctx.fillRect(
        center - 32,
        y + 65,
        15,
        13
    );

    ctx.strokeStyle = "#d5a54a";
    ctx.lineWidth = 1;

    ctx.strokeRect(
        center - 32,
        y + 65,
        15,
        13
    );

}


/* ============================================
   23. RUNNER RENDERING
   ============================================ */

function drawRunner() {

    const position = getRunnerPosition();

    if (imageLoaded.runner) {

        ctx.drawImage(
            images.runner,
            position.x,
            position.y,
            position.width,
            position.height
        );

    } else {

        drawFallbackRunner(position);

    }

}


/* ============================================
   24. FALLBACK OBSTACLE 1
   Music Band
   ============================================ */

function drawFallbackObstacle1(position) {

    const x = position.x;
    const y = position.y;

    // Three musicians standing together.
    const centers = [
        x + 22,
        x + 53,
        x + 83
    ];

    centers.forEach((center, index) => {

        // Legs.
        ctx.strokeStyle = "#273b59";
        ctx.lineWidth = 5;

        ctx.beginPath();

        ctx.moveTo(center - 5, y + 88);
        ctx.lineTo(center - 7, y + 108);

        ctx.moveTo(center + 5, y + 88);
        ctx.lineTo(center + 7, y + 108);

        ctx.stroke();

        // Body.
        ctx.fillStyle = index === 1
            ? "#ff8c42"
            : "#2878c8";

        ctx.fillRect(
            center - 11,
            y + 48,
            22,
            37
        );

        // Head.
        ctx.fillStyle = "#f2bd91";

        ctx.beginPath();
        ctx.arc(center, y + 36, 12, 0, Math.PI * 2);
        ctx.fill();

        // Hair.
        ctx.fillStyle = "#42332d";

        ctx.beginPath();
        ctx.arc(center, y + 31, 12, Math.PI, Math.PI * 2);
        ctx.fill();

    });

    // Guitar.
    ctx.fillStyle = "#d99a42";

    ctx.beginPath();
    ctx.ellipse(x + 54, y + 68, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(x + 57, y + 58, 28, 5);

    // Drum.
    ctx.fillStyle = "#e34b4b";

    ctx.beginPath();
    ctx.arc(x + 21, y + 73, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Drumsticks.
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x + 13, y + 57);
    ctx.lineTo(x + 28, y + 67);

    ctx.moveTo(x + 30, y + 56);
    ctx.lineTo(x + 15, y + 68);

    ctx.stroke();

    // Music notes.
    ctx.fillStyle = "#ffb52e";
    ctx.font = "bold 17px Arial";

    ctx.fillText("♪", x + 3, y + 17);
    ctx.fillText("♫", x + 76, y + 28);

}


/* ============================================
   25. FALLBACK OBSTACLE 2
   YouTube and Video Trap
   ============================================ */

function drawFallbackObstacle2(position) {

    const x = position.x;
    const y = position.y;

    // Video screen.
    ctx.fillStyle = "#253b59";

    ctx.beginPath();
    ctx.roundRect(
        x + 3,
        y + 8,
        94,
        76,
        8
    );
    ctx.fill();

    // Screen.
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        x + 8,
        y + 13,
        84,
        65
    );

    // Video thumbnail.
    ctx.fillStyle = "#ffb52e";

    ctx.fillRect(
        x + 12,
        y + 17,
        76,
        42
    );

    // Play button.
    ctx.fillStyle = "#e34b4b";

    ctx.beginPath();
    ctx.arc(x + 50, y + 38, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.moveTo(x + 46, y + 30);
    ctx.lineTo(x + 46, y + 46);
    ctx.lineTo(x + 58, y + 38);
    ctx.closePath();
    ctx.fill();

    // Video title lines.
    ctx.fillStyle = "#344c68";

    ctx.fillRect(x + 14, y + 64, 53, 4);
    ctx.fillRect(x + 14, y + 71, 35, 3);

    // Floating notification.
    ctx.fillStyle = "#e34b4b";

    ctx.beginPath();
    ctx.arc(x + 84, y + 9, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Arial";
    ctx.fillText("!", x + 81, y + 13);

    // Screen stand.
    ctx.fillStyle = "#344c68";

    ctx.fillRect(x + 44, y + 84, 13, 9);
    ctx.fillRect(x + 33, y + 93, 35, 5);

}


/* ============================================
   26. OBSTACLE RENDERING
   ============================================ */

function drawObstacles() {

    obstacles.forEach(obstacle => {

        const position = getObstaclePosition(obstacle);

        if (imageLoaded[obstacle.name]) {

            ctx.drawImage(
                images[obstacle.name],
                position.x,
                position.y,
                position.width,
                position.height
            );

        } else if (obstacle.name === "obstacle1") {

            drawFallbackObstacle1(position);

        } else {

            drawFallbackObstacle2(position);

        }

    });

}


/* ============================================
   27. HITBOX VISUALIZATION
   ============================================ */

function drawHitboxes() {

    if (!CONFIG.debug.showHitboxes) {
        return;
    }

    ctx.save();

    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

    // Runner's actual collision rectangle.
    const runnerHitbox = getRunnerHitbox();

    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

    ctx.strokeRect(
        runnerHitbox.x,
        runnerHitbox.y,
        runnerHitbox.width,
        runnerHitbox.height
    );

    // Actual obstacle collision rectangles.
    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

    obstacles.forEach(obstacle => {

        const hitbox = getObstacleHitbox(obstacle);

        ctx.strokeRect(
            hitbox.x,
            hitbox.y,
            hitbox.width,
            hitbox.height
        );

    });

    ctx.restore();

}


/* ============================================
   28. GROUND RENDERING
   ============================================ */

function drawGround() {

    ctx.fillStyle = "#c7d7e6";

    ctx.fillRect(
        0,
        GROUND_Y,
        GAME_WIDTH,
        GAME_HEIGHT - GROUND_Y
    );

    // Ground line.
    ctx.strokeStyle = "#6c8ca7";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(GAME_WIDTH, GROUND_Y);
    ctx.stroke();

    // Floor details.
    ctx.strokeStyle = "#afc2d3";
    ctx.lineWidth = 1;

    const offset = backgroundOffset % 65;

    for (let x = -65 - offset; x < GAME_WIDTH; x += 65) {

        ctx.beginPath();

        ctx.moveTo(x, GROUND_Y + 35);
        ctx.lineTo(x + 30, GROUND_Y + 35);

        ctx.stroke();

    }

}


/* ============================================
   29. COMPLETE SCENE RENDERING
   ============================================ */

function renderGame() {

    ctx.clearRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    // Render from back to front.
    drawBackground();

    drawDoodads();

    drawGround();

    drawObstacles();

    drawRunner();

    // Debug outlines are always drawn last.
    drawHitboxes();

}


/* ============================================
   30. GAME UPDATE
   ============================================ */

function updateGame(deltaTime) {

    if (gameState !== "playing") {
        return;
    }

    updateRunner(deltaTime);

    updateDifficulty(deltaTime);

    updateBackground(deltaTime);

    updateDoodads(deltaTime);

    updateObstacles(deltaTime);

    // Award score for surviving.
    score += deltaTime * 5;

    // Update high score.
    if (score > highScore) {

        highScore = score;

        saveHighScore();

    }

    updateScoreDisplay();

    checkGameCollisions();

}


/* ============================================
   31. MAIN ANIMATION LOOP
   Uses delta time to maintain consistent speed.
   ============================================ */

function gameLoop(timestamp) {

    animationFrameId = null;

    if (lastFrameTime === 0) {

        lastFrameTime = timestamp;

    }

    const deltaTime = Math.min(
        (timestamp - lastFrameTime) / 1000,
        0.05
    );

    lastFrameTime = timestamp;

    if (gameState === "playing") {

        updateGame(deltaTime);

    }

    renderGame();

    if (gameState === "playing") {

        animationFrameId =
            requestAnimationFrame(gameLoop);

    }

}


/* ============================================
   32. START GAME
   ============================================ */

function startGame() {

    if (gameState === "playing") {
        return;
    }

    resetGame();

    gameState = "playing";

    gameOverlay.style.display = "none";

    startButton.textContent = RESTART_BUTTON_TEXT;

    lastFrameTime = 0;

    // Start exactly one animation loop.
    if (animationFrameId === null) {

        animationFrameId =
            requestAnimationFrame(gameLoop);

    }

}


/* ============================================
   33. RESET GAME
   ============================================ */

function resetGame() {

    score = 0;

    gameSpeed = CONFIG.gameplay.startingSpeed;

    elapsedTime = 0;

    nextObstacleDistance =
        CONFIG.gameplay.minObstacleSpacing +
        Math.random() *
        (
            CONFIG.gameplay.maxObstacleSpacing -
            CONFIG.gameplay.minObstacleSpacing
        );

    obstacles = [];

    runner.x = CONFIG.runner.x;

    runner.y = GROUND_Y;

    runner.velocityY = 0;

    runner.grounded = true;

    runner.animationTime = 0;

    backgroundOffset = 0;

    doodad1Offset = 0;

    doodad2Offset = 0;

    runnerAnimationTime = 0;

    updateRunnerDimensions();

    updateScoreDisplay();

    overlayTitle.textContent = "Ready to Beat the Deadline?";

    overlayMessage.textContent =
        "Get ready to run! Avoid the distractions and complete your tasks before the deadline.";

    startButton.textContent = START_BUTTON_TEXT;

    renderGame();

}


/* ============================================
   34. GAME OVER
   ============================================ */

function endGame() {

    if (gameState !== "playing") {
        return;
    }

    gameState = "gameover";

    if (animationFrameId !== null) {

        cancelAnimationFrame(animationFrameId);

        animationFrameId = null;

    }

    lastFrameTime = 0;

    if (score > highScore) {

        highScore = score;

        saveHighScore();

    }

    updateScoreDisplay();

    overlayTitle.textContent = "Deadline Missed!";

    overlayMessage.textContent =
        `Your final score is ${Math.floor(score)} points. You survived the office distractions! Try again and beat your high score of ${Math.floor(highScore)} points.`;

    startButton.textContent = RESTART_BUTTON_TEXT;

    gameOverlay.style.display = "flex";

    renderGame();

}


/* ============================================
   35. KEYBOARD CONTROLS
   ============================================ */

function handleKeyDown(event) {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        event.preventDefault();

        if (gameState === "playing") {

            jump();

        } else {

            startGame();

        }

    }

}


document.addEventListener("keydown", handleKeyDown);


/* ============================================
   36. MOUSE AND TOUCH CONTROLS
   ============================================ */

// Prevent a touch and its synthetic mouse click
// from causing two jumps.

let lastTouchTime = 0;

canvas.addEventListener("pointerdown", event => {

    if (
        event.pointerType === "touch" ||
        event.pointerType === "pen"
    ) {

        lastTouchTime = Date.now();

    }

    if (gameState === "playing") {

        jump();

    } else {

        startGame();

    }

});


canvas.addEventListener("click", () => {

    // Ignore synthetic clicks immediately following touch.
    if (Date.now() - lastTouchTime < 500) {
        return;
    }

    if (gameState === "playing") {

        jump();

    } else {

        startGame();

    }

});


// Prevent mobile browser gestures from interfering
// with gameplay when the player touches the Canvas.
canvas.style.touchAction = "none";


/* ============================================
   37. START / RESTART BUTTON
   ============================================ */

startButton.addEventListener("click", () => {

    startGame();

});


/* ============================================
   38. WINDOW RESIZE
   ============================================ */

window.addEventListener("resize", () => {

    // CSS scales the Canvas while preserving
    // the logical 960 x 450 coordinate system.

    renderGame();

});


/* ============================================
   39. INITIALIZE GAME
   ============================================ */

function initializeGame() {

    updateRunnerDimensions();

    updateScoreDisplay();

    loadImages();

    // Show the initial game screen.
    gameState = "ready";

    gameOverlay.style.display = "flex";

    startButton.textContent = START_BUTTON_TEXT;

    // Draw the initial scene.
    renderGame();

}


// Start initialization.
initializeGame();
