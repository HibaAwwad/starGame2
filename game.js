"use strict";

const NumberHunterGame = {
    engine: null,
    assetLoader: null,
    
    player: null,
    stars: [],
    particles: [],
    
    // Game state
    level: 1,
    targetNumber: 50,
    timeRemaining: 45,
    lastSecond: Date.now(),
    gameState: "playing", 
    score: 0,
    maxStars: 4,
    maxLevel: 5,
    highScore: 0,
    
    // Motivation messages
    encouragementMessages: [
        "Great job!",
        "Keep going!",
        "Awesome!",
        "Fantastic!",
        "You're doing great!"
    ],
    currentMessage: "",
    messageTimer: 0,
    messageDisplayTime: 2000,

    init: () => {
        NumberHunterGame.engine = new Engine("gameCanvas");
        NumberHunterGame.assetLoader = new AssetLoader();
        
        // Load high score
        NumberHunterGame.loadHighScore();
        
        // Load assets
        const bgSprite = NumberHunterGame.assetLoader.loadImage("background", "assets/background.png");
        const playerSprite = NumberHunterGame.assetLoader.loadImage("player", "assets/player.png");
        const starSprite = NumberHunterGame.assetLoader.loadImage("star", "assets/star.png");
        
        NumberHunterGame.assetLoader.loadSound("collect", "assets/collect.wav");
        
        // Wait for images to load
        NumberHunterGame.assetLoader.waitForImages([bgSprite, playerSprite, starSprite], () => {
            NumberHunterGame.start();
        });
    },

    loadHighScore: () => {
        const saved = localStorage.getItem("numberHunterHighScore");
        if (saved) {
            NumberHunterGame.highScore = parseInt(saved);
        }
    },

    saveHighScore: () => {
        if (NumberHunterGame.score > NumberHunterGame.highScore) {
            NumberHunterGame.highScore = NumberHunterGame.score;
            localStorage.setItem("numberHunterHighScore", NumberHunterGame.highScore.toString());
        }
    },

    start: () => {
        // Create player
        NumberHunterGame.player = new Player(330, 205, 40, 40, 4);
        NumberHunterGame.player.setSprite(NumberHunterGame.assetLoader.getImage("player"));
        
        // Spawn initial stars
        NumberHunterGame.spawnStars();
        
        // Start game loop
        requestAnimationFrame(NumberHunterGame.gameLoop);
    },

    spawnStars: () => {
        while (NumberHunterGame.stars.length < NumberHunterGame.maxStars) {
            const star = new Star(
                NumberHunterGame.engine.getCanvasWidth(),
                NumberHunterGame.engine.getCanvasHeight(),
                NumberHunterGame.level
            );
            star.setSprite(NumberHunterGame.assetLoader.getImage("star"));
            NumberHunterGame.stars.push(star);
        }
    },

    showEncouragementMessage: () => {
        const randomIndex = Math.floor(Math.random() * NumberHunterGame.encouragementMessages.length);
        NumberHunterGame.currentMessage = NumberHunterGame.encouragementMessages[randomIndex];
        NumberHunterGame.messageTimer = Date.now();
    },

    createParticles: (x, y, color) => {
        for (let i = 0; i < 8; i++) {
            NumberHunterGame.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1.0,
                color: color,
                size: Math.random() * 4 + 2
            });
        }
    },

    updateParticles: () => {
        NumberHunterGame.particles = NumberHunterGame.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // Gravity
            p.life -= 0.02;
            return p.life > 0;
        });
    },

    drawParticles: () => {
        NumberHunterGame.particles.forEach(p => {
            NumberHunterGame.engine.ctx.globalAlpha = p.life;
            NumberHunterGame.engine.drawCircle(p.x, p.y, p.size, p.color);
            NumberHunterGame.engine.ctx.globalAlpha = 1.0;
        });
    },

    update: () => {
        if (NumberHunterGame.gameState !== "playing") return;

        // Update timer
        if (Date.now() - NumberHunterGame.lastSecond >= 1000) {
            NumberHunterGame.timeRemaining--;
            NumberHunterGame.lastSecond = Date.now();
            
            if (NumberHunterGame.timeRemaining <= 0) {
                NumberHunterGame.gameState = "lost";
                NumberHunterGame.saveHighScore();
            }
        }

        // Update player
        NumberHunterGame.player.update(NumberHunterGame.engine);

        // Update particles
        NumberHunterGame.updateParticles();

        // Update stars and check collisions
        NumberHunterGame.stars = NumberHunterGame.stars.filter(star => {
            const isActive = star.update();
            
            if (!star.isCollecting() && NumberHunterGame.engine.checkCollision(
                NumberHunterGame.player.getBounds(), 
                star.getBounds()
            )) {
                NumberHunterGame.handleStarCollection(star);
            }
            
            return isActive;
        });

        // Spawn new stars
        NumberHunterGame.spawnStars();

        // Update UI
        NumberHunterGame.updateUI();
    },

    handleStarCollection: (star) => {
        star.startCollecting();
        NumberHunterGame.player.addNumber(star.getNumber());
        NumberHunterGame.score++;
        NumberHunterGame.assetLoader.playSound("collect");
        
        // Create particle effect
        const centerX = star.x + star.width / 2;
        const centerY = star.y + star.height / 2;
        NumberHunterGame.createParticles(centerX, centerY, "#ffd700");
        
        // Show encouragement message occasionally
        if (Math.random() < 0.3) {
            NumberHunterGame.showEncouragementMessage();
        }
        
        // Check if target reached
        if (NumberHunterGame.player.getNumber() >= NumberHunterGame.targetNumber) {
            NumberHunterGame.nextLevel();
        }
    },

    nextLevel: () => {
        NumberHunterGame.level++;
        
        if (NumberHunterGame.level > NumberHunterGame.maxLevel) {
            NumberHunterGame.gameState = "won";
            NumberHunterGame.saveHighScore();
            return;
        }
        
        // Show level up message
        NumberHunterGame.currentMessage = `Level ${NumberHunterGame.level}!`;
        NumberHunterGame.messageTimer = Date.now();
        
        // Increase difficulty
        NumberHunterGame.targetNumber = NumberHunterGame.player.getNumber() + (30 + NumberHunterGame.level * 20);
        NumberHunterGame.timeRemaining = 45;
    },

    updateUI: () => {
        document.getElementById("level").textContent = NumberHunterGame.level;
        document.getElementById("playerNum").textContent = NumberHunterGame.player.getNumber();
        document.getElementById("target").textContent = NumberHunterGame.targetNumber;
        document.getElementById("time").textContent = NumberHunterGame.timeRemaining;
        document.getElementById("highScore").textContent = NumberHunterGame.highScore;
    },

    draw: () => {
        // Draw background
        NumberHunterGame.engine.drawRect(0, 0, 
            NumberHunterGame.engine.getCanvasWidth(), 
            NumberHunterGame.engine.getCanvasHeight(), 
            "#001f3f"
        );
        
        const bgSprite = NumberHunterGame.assetLoader.getImage("background");
        if (bgSprite && bgSprite.complete) {
            NumberHunterGame.engine.drawImage(bgSprite, 0, 0, 
                NumberHunterGame.engine.getCanvasWidth(), 
                NumberHunterGame.engine.getCanvasHeight()
            );
        }

        // Draw particles
        NumberHunterGame.drawParticles();

        // Draw stars
        NumberHunterGame.stars.forEach(star => star.draw(NumberHunterGame.engine));

        // Draw player
        NumberHunterGame.player.draw(NumberHunterGame.engine);

        // Draw encouragement message
        if (NumberHunterGame.currentMessage && 
            Date.now() - NumberHunterGame.messageTimer < NumberHunterGame.messageDisplayTime) {
            const progress = (Date.now() - NumberHunterGame.messageTimer) / NumberHunterGame.messageDisplayTime;
            const alpha = 1 - progress;
            
            NumberHunterGame.engine.ctx.save();
            NumberHunterGame.engine.ctx.globalAlpha = alpha;
            
            NumberHunterGame.engine.drawText(
                NumberHunterGame.currentMessage,
                NumberHunterGame.engine.getCanvasWidth() / 2,
                80,
                {
                    font: "bold 36px Arial",
                    color: "#ffd700",
                    align: "center",
                    stroke: true,
                    strokeColor: "#ff8800",
                    strokeWidth: 4
                }
            );
            
            NumberHunterGame.engine.ctx.restore();
        }

        // Draw instructions
        NumberHunterGame.engine.drawText(
            `Collect numbers to reach Target Number`,
            NumberHunterGame.engine.getCanvasWidth() / 2,
            NumberHunterGame.engine.getCanvasHeight() - 10,
            {
                font: "14px Arial",
                color: "white",
                align: "center"
            }
        );

        // Draw game over or win screens
        if (NumberHunterGame.gameState === "lost") {
            NumberHunterGame.drawGameOver();
        } else if (NumberHunterGame.gameState === "won") {
            NumberHunterGame.drawWinScreen();
        }
    },

    drawGameOver: () => {
        const ctx = NumberHunterGame.engine.ctx;
        const centerX = NumberHunterGame.engine.getCanvasWidth() / 2;
        const centerY = NumberHunterGame.engine.getCanvasHeight() / 2;
        
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, NumberHunterGame.engine.getCanvasWidth(), NumberHunterGame.engine.getCanvasHeight());
        
        NumberHunterGame.engine.drawText("TIME'S UP", centerX, centerY - 60, {
            font: "bold 48px Arial",
            color: "#ff4444",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Your Number: ${NumberHunterGame.player.getNumber()}`, centerX, centerY - 10, {
            font: "24px Arial",
            color: "white",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Your Target: ${NumberHunterGame.targetNumber}`, centerX, centerY + 20, {
            font: "24px Arial",
            color: "white",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Reached Level: ${NumberHunterGame.level}`, centerX, centerY + 50, {
            font: "24px Arial",
            color: "white",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Stars Collected: ${NumberHunterGame.score}`, centerX, centerY + 80, {
            font: "24px Arial",
            color: "#ffd700",
            align: "center"
        });
        
        if (NumberHunterGame.score === NumberHunterGame.highScore && NumberHunterGame.score > 0) {
            NumberHunterGame.engine.drawText("★ NEW HIGH SCORE! ★", centerX, centerY + 110, {
                font: "bold 22px Arial",
                color: "#00ff00",
                align: "center"
            });
        }
        
        NumberHunterGame.engine.drawText("Refresh page to play again", centerX, centerY + 140, {
            font: "18px Arial",
            color: "#aaa",
            align: "center"
        });
    },

    drawWinScreen: () => {
        const ctx = NumberHunterGame.engine.ctx;
        const centerX = NumberHunterGame.engine.getCanvasWidth() / 2;
        const centerY = NumberHunterGame.engine.getCanvasHeight() / 2;
        
        ctx.fillStyle = "rgba(0, 50, 0, 0.8)";
        ctx.fillRect(0, 0, NumberHunterGame.engine.getCanvasWidth(), NumberHunterGame.engine.getCanvasHeight());
        
        NumberHunterGame.engine.drawText("YOU WIN!", centerX, centerY - 60, {
            font: "bold 52px Arial",
            color: "#ffd700",
            align: "center",
            stroke: true,
            strokeColor: "#ff8800",
            strokeWidth: 5
        });
        
        NumberHunterGame.engine.drawText("You completed all levels!", centerX, centerY - 10, {
            font: "24px Arial",
            color: "white",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Final Number: ${NumberHunterGame.player.getNumber()}`, centerX, centerY + 20, {
            font: "24px Arial",
            color: "white",
            align: "center"
        });
        
        NumberHunterGame.engine.drawText(`Stars Collected: ${NumberHunterGame.score}`, centerX, centerY + 50, {
            font: "24px Arial",
            color: "#ffd700",
            align: "center"
        });
        
        if (NumberHunterGame.score === NumberHunterGame.highScore) {
            NumberHunterGame.engine.drawText("★ NEW HIGH SCORE! ★", centerX, centerY + 80, {
                font: "bold 26px Arial",
                color: "#00ff00",
                align: "center"
            });
        }
        
        NumberHunterGame.engine.drawText("Refresh page to play again", centerX, centerY + 120, {
            font: "18px Arial",
            color: "#aaa",
            align: "center"
        });
    },

    gameLoop: () => {
        NumberHunterGame.engine.clearCanvas();
        NumberHunterGame.update();
        NumberHunterGame.draw();
        requestAnimationFrame(NumberHunterGame.gameLoop);
    }
};

document.addEventListener("DOMContentLoaded", NumberHunterGame.init);