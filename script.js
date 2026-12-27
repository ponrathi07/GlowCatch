
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const timerDisplay = document.getElementById("timer");

const message = document.getElementById("message");
const videoElement = document.getElementById("input_video");

const cameraBtn = document.getElementById("cameraBtn");
const cameraStatus = document.getElementById("cameraStatus");

// Game variables

let player;
let objects = [];

let score = 0;
let lives = 3;
let timeLeft = 60;

let running = false;
let lastTime = 0;
let spawnTimer = 0;
let elapsed = 0;

let animationId = null;


// Keyboard controls

const keys = {
    left: false,
    right: false
};

// Hand tracking variables

let handTargetX = null;
let hands = null;
let camera = null;
let cameraStarted = false;

// Reset game

function resetGame() {

    player = {
        x: 365,
        y: 385,
        width: 70,
        speed: 360
    };

    objects = [];

    score = 0;
    lives = 3;
    timeLeft = 60;

    elapsed = 0;
    spawnTimer = 0;

    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    timerDisplay.textContent = timeLeft;

    handTargetX = null;

    keys.left = false;
    keys.right = false;
}

// Draw background

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, 450
    );

    gradient.addColorStop(0, "#17052c");
    gradient.addColorStop(1, "#641c3e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // Stars

    for (let i = 0; i < 35; i++) {

        const x = (i * 137) % 800;
        const y = (i * 79) % 350;

        ctx.fillStyle = "#ffe9a3";
        ctx.fillRect(x, y, 2, 2);
    }

    // Ground

    ctx.fillStyle = "#3a1235";
    ctx.fillRect(0, 430, 800, 20);

    ctx.fillStyle = "#ffd700";
    ctx.fillRect(0, 428, 800, 2);
}

// Draw player basket

function drawPlayer() {

    ctx.font = "55px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "🧺",
        player.x + 35,
        player.y + 45
    );
}

// Create falling objects

function createObject() {

    const isBad = Math.random() < 0.25;

    let emoji;

    if (isBad) {
        emoji = "🧨";
    } else {
        emoji = Math.random() < 0.5 ? "🪔" : "🍬";
    }

    objects.push({

        x: Math.random() * 740 + 30,
        y: -40,

        emoji: emoji,
        bad: isBad,
        collected: false,

        speed: 150 + Math.random() * 80 + score * 1.5
    });
}

// Draw falling objects

function drawObjects() {

    ctx.font = "32px Arial";
    ctx.textAlign = "center";

    objects.forEach(function(obj) {

        ctx.fillText(
            obj.emoji,
            obj.x,
            obj.y
        );

    });
}

// Update game

function update(delta) {

    // Keyboard movement

    if (keys.left) {
        player.x -= player.speed * delta;
    }

    if (keys.right) {
        player.x += player.speed * delta;
    }

    // Hand movement

    if (handTargetX !== null) {

        player.x +=
            (handTargetX - player.x) *
            Math.min(1, 12 * delta);

    }

    // Keep basket inside canvas

    player.x = Math.max(
        0,
        Math.min(730, player.x)
    );

    // Create falling objects

    spawnTimer += delta;

    if (spawnTimer > 0.8) {

        createObject();
        spawnTimer = 0;

    }

    // Move and collect objects

    objects.forEach(function(obj) {

        obj.y += obj.speed * delta;

        const hit =
            obj.x > player.x &&
            obj.x < player.x + player.width &&
            obj.y > player.y &&
            obj.y < player.y + 65;

        if (hit && !obj.collected) {

            obj.collected = true;

            if (obj.bad) {

                lives--;
                livesDisplay.textContent = lives;

            } else {

                score += 10;
                scoreDisplay.textContent = score;

            }
        }

    });

    // Remove collected objects

    objects = objects.filter(function(obj) {

        return obj.y < 470 && !obj.collected;

    });

    // Timer

    elapsed += delta;

    timeLeft = Math.max(
        0,
        60 - Math.floor(elapsed)
    );

    timerDisplay.textContent = timeLeft;

    // Game over

    if (lives <= 0 || timeLeft <= 0) {

        endGame();

    }
}

// Draw everything

function draw() {

    drawBackground();
    drawPlayer();
    drawObjects();

}

// Game animation loop

function gameLoop(timestamp) {

    if (!running) return;

    const delta = Math.min(
        (timestamp - lastTime) / 1000,
        0.05
    );

    lastTime = timestamp;

    update(delta);
    draw();

    if (running) {

        animationId =
            requestAnimationFrame(gameLoop);

    }
}

// Start game

function startGame() {

    if (running) return;

    if (animationId !== null) {

        cancelAnimationFrame(animationId);

    }

    resetGame();

    running = true;

    message.style.display = "none";

    lastTime = performance.now();

    animationId =
        requestAnimationFrame(gameLoop);

}

// End game

function endGame() {

    running = false;

    message.innerHTML = "";

    const heading = document.createElement("h2");

    heading.textContent = "🎆 Game Over! 🎆";

    const result = document.createElement("p");

    result.textContent =
        "Your final score: " + score;

    const feedback = document.createElement("p");

    feedback.textContent =
        score >= 100
            ? "Amazing Diwali Champion!"
            : "Keep practicing!";

    const restartButton = document.createElement("button");

    restartButton.textContent = "Play Again";

    restartButton.addEventListener(
        "click",
        startGame
    );

    message.appendChild(heading);
    message.appendChild(result);
    message.appendChild(feedback);
    message.appendChild(restartButton);

    message.style.display = "flex";

}

// Start button

document.getElementById("startBtn")
    .addEventListener("click", startGame);

// Keyboard events

document.addEventListener("keydown", function(event) {

    if (event.key === "ArrowLeft") {

        keys.left = true;
        event.preventDefault();

    }

    if (event.key === "ArrowRight") {

        keys.right = true;
        event.preventDefault();

    }

});

document.addEventListener("keyup", function(event) {

    if (event.key === "ArrowLeft") {
        keys.left = false;
    }

    if (event.key === "ArrowRight") {
        keys.right = false;
    }

});
// STOP GAME AND TURN OFF CAMERA

async function stopGame() {

    // Stop game animation
    running = false;

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    // Stop keyboard movement
    keys.left = false;
    keys.right = false;

    // Stop hand movement
    handTargetX = null;

    // Stop webcam and release camera
    if (camera !== null) {

        camera.stop();
        camera = null;

    }

    // Stop all webcam media tracks
    if (videoElement.srcObject) {

        videoElement.srcObject
            .getTracks()
            .forEach(function(track) {

                track.stop();

            });

        videoElement.srcObject = null;
    }

    // Close MediaPipe hand tracking
    if (hands !== null) {

        await hands.close();
        hands = null;

    }

    cameraStarted = false;

    // Update buttons and status
    cameraBtn.disabled = false;
    cameraBtn.textContent = "📷 Enable Hand Control";

    cameraStatus.textContent =
        "Camera OFF. Game stopped.";

    // Show stopped message
    message.innerHTML = `
        <h2>⏹ Game Stopped!</h2>
        <p>Your camera has been turned off.</p>
        <button id="restartBtn">Play Again</button>
    `;

    message.style.display = "flex";

    document.getElementById("restartBtn")
        .addEventListener("click", startGame);

    // Clear canvas objects
    objects = [];

    draw();

}

// Stop button event
document.getElementById("stopBtn")
    .addEventListener("click", stopGame);

// AI HAND TRACKING

async function initializeHandTracking() {

    try {

        cameraBtn.disabled = true;

        cameraStatus.textContent =
            "Initializing AI hand tracking...";

        // Check MediaPipe libraries

        if (typeof Hands === "undefined") {

            throw new Error(
                "MediaPipe Hands library not loaded. Check internet."
            );

        }

        if (typeof Camera === "undefined") {

            throw new Error(
                "MediaPipe Camera library not loaded."
            );

        }

        // Initialize AI hand detection

        hands = new Hands({

            locateFile: function(file) {

                return "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" + file;

            }

        });

        hands.setOptions({

            maxNumHands: 1,
            modelComplexity: 1,

            minDetectionConfidence: 0.6,
            minTrackingConfidence: 0.6

        });

        // Detect hand position

        hands.onResults(function(results) {

            if (
                !results.multiHandLandmarks ||
                results.multiHandLandmarks.length === 0
            ) {

                handTargetX = null;

                cameraStatus.textContent =
                    "Show your hand in front of the camera.";

                return;

            }

            const landmarks =
                results.multiHandLandmarks[0];

            // Palm center landmark

            const palmX = landmarks[9].x;

            // Convert camera position to game position

            handTargetX =
                (1 - palmX) *
                (canvas.width - player.width);

            cameraStatus.textContent =
                "Hand detected! Move your hand left or right.";

        });

        // Initialize webcam

        camera = new Camera(videoElement, {

            onFrame: async function() {

                if (hands) {

                    await hands.send({
                        image: videoElement
                    });

                }

            },

            width: 640,
            height: 480

        });

        // Start camera

        await camera.start();

        cameraStarted = true;

        cameraBtn.textContent =
            "📷 Camera Enabled";

        cameraStatus.textContent =
            "Camera connected! Show your hand.";

    }

    catch (error) {

        console.error(
            "Hand tracking error:",
            error
        );

        cameraStatus.textContent =
            "Error: " + error.message;

        cameraBtn.disabled = false;

    }

}

// Camera button

cameraBtn.addEventListener(
    "click",
    initializeHandTracking
);

// Initial screen

resetGame();
draw();
