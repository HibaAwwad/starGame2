"use strict";

class Star {
    constructor(canvasWidth, canvasHeight, level) {
        this.size = 40;
        this.x = Math.random() * (canvasWidth - 50) + 10;
        this.y = Math.random() * (canvasHeight - 80) + 40;
        this.width = this.size;
        this.height = this.size;
        
        this.angle = 0;
        this.rotationSpeed = 0.02;
        
        this.collecting = false;
        this.collectStart = 0;
        this.collectDuration = 500;
        
        // Glow effect
        this.glowIntensity = 0;
        this.glowDirection = 1;
        
        // Floating animation
        this.floatOffset = Math.random() * Math.PI * 2;
        this.floatSpeed = 0.02;
        this.floatAmplitude = 3;
        
        this.sprite = null;
        this.number = this.generateNumber(level);
    }

    generateNumber(level) {
        if (level <= 2) {
            return Math.floor(Math.random() * 10) + 1; // 1-10
        } else if (level <= 4) {
            return Math.floor(Math.random() * 20) + 5; // 5-25
        } else {
            return Math.floor(Math.random() * 30) + 10; // 10-40
        }
    }

    setSprite(sprite) {
        this.sprite = sprite;
    }

    startCollecting() {
        this.collecting = true;
        this.collectStart = Date.now();
    }

    isCollecting() {
        return this.collecting;
    }

    getNumber() {
        return this.number;
    }

    update() {
        // Rotate star
        this.angle += this.rotationSpeed;
        
        // Update glow effect
        this.glowIntensity += 0.02 * this.glowDirection;
        if (this.glowIntensity > 1) {
            this.glowIntensity = 1;
            this.glowDirection = -1;
        } else if (this.glowIntensity < 0) {
            this.glowIntensity = 0;
            this.glowDirection = 1;
        }
        
        // Update floating animation
        this.floatOffset += this.floatSpeed;
        
        // Handle collection animation
        if (this.collecting) {
            if (Date.now() - this.collectStart > this.collectDuration) {
                return false; // Remove star after collection
            }
        }
        
        return true; // Keep star active
    }

    draw(engine) {
        const floatY = Math.sin(this.floatOffset) * this.floatAmplitude;
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2 + floatY;
        
        engine.ctx.save();
        engine.ctx.translate(centerX, centerY);
        engine.ctx.rotate(this.angle);
        
        let drawSize = this.size;
        let alpha = 1;
        
        if (this.collecting) {
            const progress = (Date.now() - this.collectStart) / this.collectDuration;
            drawSize = this.size * (1 - progress);
            alpha = 1 - progress;
        }
        
        engine.ctx.globalAlpha = alpha;
        
        // Draw glow effect
        if (!this.collecting && drawSize > 10) {
            const gradient = engine.ctx.createRadialGradient(0, 0, 0, 0, 0, drawSize);
            gradient.addColorStop(0, `rgba(255, 215, 0, ${this.glowIntensity * 0.3})`);
            gradient.addColorStop(0.5, `rgba(255, 215, 0, ${this.glowIntensity * 0.15})`);
            gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
            
            engine.ctx.fillStyle = gradient;
            engine.ctx.beginPath();
            engine.ctx.arc(0, 0, drawSize * 1.5, 0, Math.PI * 2);
            engine.ctx.fill();
        }
        
        // Draw star sprite or shape
        if (this.sprite && this.sprite.complete) {
            engine.ctx.drawImage(this.sprite, -drawSize/2, -drawSize/2, drawSize, drawSize);
        } else {
            // Draw star shape with gradient
            const gradient = engine.ctx.createRadialGradient(0, 0, 0, 0, 0, drawSize/2);
            gradient.addColorStop(0, "#ffed4e");
            gradient.addColorStop(1, "#ffd700");
            
            engine.ctx.fillStyle = gradient;
            engine.ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                const x = Math.cos(angle) * drawSize / 2;
                const y = Math.sin(angle) * drawSize / 2;
                if (i === 0) engine.ctx.moveTo(x, y);
                else engine.ctx.lineTo(x, y);
            }
            engine.ctx.closePath();
            engine.ctx.fill();
            
            // Draw border with glow
            engine.ctx.strokeStyle = "#ff8800";
            engine.ctx.lineWidth = 2;
            engine.ctx.shadowColor = "#ffd700";
            engine.ctx.shadowBlur = 5 + this.glowIntensity * 5;
            engine.ctx.stroke();
            engine.ctx.shadowBlur = 0;
        }
        
        engine.ctx.restore();
        
        // Draw number on star
        if (!this.collecting && drawSize > 10) {
            engine.ctx.globalAlpha = alpha;
            engine.drawText(this.number.toString(), centerX, centerY, {
                align: "center",
                baseline: "middle",
                font: "bold 20px Arial",
                color: "#000",
                stroke: true,
                strokeColor: "#fff",
                strokeWidth: 2
            });
            engine.ctx.globalAlpha = 1;
        }
    }

    getBounds() {
        const floatY = Math.sin(this.floatOffset) * this.floatAmplitude;
        return {
            x: this.x,
            y: this.y + floatY,
            width: this.width,
            height: this.height
        };
    }
}