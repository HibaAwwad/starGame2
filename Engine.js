"use strict";

class Engine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext("2d");
        this.keys = {};
        
        this.setupInput();
    }

    setupInput() {
        document.addEventListener("keydown", e => {
            this.keys[e.key] = true;
            e.preventDefault();
        });
        
        document.addEventListener("keyup", e => {
            this.keys[e.key] = false;
            e.preventDefault();
        });
    }

    isKeyPressed(key) {
        return this.keys[key] || false;
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawImage(sprite, x, y, width, height) {
        if (sprite && sprite.complete) {
            this.ctx.save();
            this.ctx.translate(x, y);
            this.ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, 0, 0, width, height);
            this.ctx.restore();
        }
    }

    drawCircle(x, y, radius, color) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawRect(x, y, width, height, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width, height);
    }

    drawText(text, x, y, options = {}) {
        this.ctx.save();
        this.ctx.fillStyle = options.color || "white";
        this.ctx.font = options.font || "20px Arial";
        this.ctx.textAlign = options.align || "left";
        this.ctx.textBaseline = options.baseline || "top";
        
        if (options.stroke) {
            this.ctx.strokeStyle = options.strokeColor || "black";
            this.ctx.lineWidth = options.strokeWidth || 3;
            this.ctx.strokeText(text, x, y);
        }
        
        if (options.shadow) {
            this.ctx.shadowColor = "rgba(0,0,0,0.5)";
            this.ctx.shadowBlur = 4;
        }
        
        this.ctx.fillText(text, x, y);
        this.ctx.restore();
    }

    checkCollision(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }

    getCanvasWidth() {
        return this.canvas.width;
    }

    getCanvasHeight() {
        return this.canvas.height;
    }
}