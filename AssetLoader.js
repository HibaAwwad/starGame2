"use strict";

class AssetLoader {
    constructor() {
        this.images = {};
        this.sounds = {};
    }

    loadImage(key, src) {
        const img = new Image();
        img.src = src;
        this.images[key] = img;
        return img;
    }

    loadSound(key, src) {
        const sound = new Audio(src);
        this.sounds[key] = sound;
        return sound;
    }

    getImage(key) {
        return this.images[key];
    }

    getSound(key) {
        return this.sounds[key];
    }

    playSound(key) {
        const sound = this.sounds[key];
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log("Sound not available"));
        }
    }

    waitForImages(images, callback) {
        let loadedCount = 0;
        images.forEach(img => {
            if (img.complete) loadedCount++;
            else img.onload = () => { 
                loadedCount++; 
                if (loadedCount === images.length) callback(); 
            };
        });
        if (loadedCount === images.length) callback();
    }
}