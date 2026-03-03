"use strict";

class Player {
    constructor(x, y, width, height, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.number = 1; 
        this.sprite = null;
    }

    setSprite(sprite) {
        this.sprite = sprite;
    }

    addNumber(value) {
        this.number += value;
    }

    getNumber() {
        return this.number;
    }

    update(engine) {
        // Movement controls
        if (engine.isKeyPressed("ArrowUp") || engine.isKeyPressed("w") || engine.isKeyPressed("W")) {
            this.y -= this.speed;
        }
        if (engine.isKeyPressed("ArrowDown") || engine.isKeyPressed("s") || engine.isKeyPressed("S")) {
            this.y += this.speed;
        }
        if (engine.isKeyPressed("ArrowLeft") || engine.isKeyPressed("a") || engine.isKeyPressed("A")) {
            this.x -= this.speed;
        }
        if (engine.isKeyPressed("ArrowRight") || engine.isKeyPressed("d") || engine.isKeyPressed("D")) {
            this.x += this.speed;
        }

        // Boundary constraints
        this.x = Math.max(0, Math.min(engine.getCanvasWidth() - this.width, this.x));
        this.y = Math.max(0, Math.min(engine.getCanvasHeight() - this.height, this.y));
    }

    draw(engine) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const radius = this.width / 2;

        // Draw player sprite or circle
        if (this.sprite && this.sprite.complete) {
            engine.drawImage(this.sprite, this.x, this.y, this.width, this.height);
        } else {
            // Draw blue circle
            engine.drawCircle(centerX, centerY, radius, "#3498db");
            
            // Draw border
            engine.ctx.strokeStyle = "#2c3e50";
            engine.ctx.lineWidth = 3;
            engine.ctx.beginPath();
            engine.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            engine.ctx.stroke();
        }
        
        // Draw player number
        engine.drawText(this.number.toString(), centerX, centerY, {
            align: "center",
            baseline: "middle",
            font: "bold 18px Arial",
            color: "white",
            stroke: true,
            strokeColor: "black",
            strokeWidth: 3
        });
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}