const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('ball-count');
const addBallsBtn = document.getElementById('add-balls-btn');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

let balls = [];
let particles = [];
let ballCount = 0;

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// Utility functions
function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomRGB() {
    return `rgb(${random(100, 255)}, ${random(100, 255)}, ${random(100, 255)})`;
}

// Base Shape Class
class Shape {
    constructor(x, y, velX, velY) {
        this.x = x;
        this.y = y;
        this.velX = velX;
        this.velY = velY;
    }
}

// Particle Class for explosions (New Feature)
class Particle extends Shape {
    constructor(x, y, color) {
        super(x, y, random(-5, 5), random(-5, 5));
        this.color = color;
        this.size = random(2, 5);
        this.life = 1.0; 
        this.decay = random(0.02, 0.05);
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.velX;
        this.y += this.velY;
        this.life -= this.decay;
    }
}

// Ball Class
class Ball extends Shape {
    constructor(x, y, velX, velY, color, size) {
        super(x, y, velX, velY);
        this.color = color;
        this.size = size;
        this.exists = true;
    }

    draw() {
        if (!this.exists) return;
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
        
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    update() {
        if (!this.exists) return;
        if ((this.x + this.size) >= width || (this.x - this.size) <= 0) {
            this.velX = -(this.velX);
        }
        if ((this.y + this.size) >= height || (this.y - this.size) <= 0) {
            this.velY = -(this.velY);
        }

        this.x += this.velX;
        this.y += this.velY;
    }

    collisionDetect() {
        if (!this.exists) return;
        for (const ball of balls) {
            if (!(this === ball) && ball.exists) {
                const dx = this.x - ball.x;
                const dy = this.y - ball.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.size + ball.size) {
                    ball.color = this.color = randomRGB();
                }
            }
        }
    }
}

// EvilCircle Class
class EvilCircle extends Shape {
    constructor(x, y) {
        super(x, y, 20, 20);
        this.color = 'white';
        this.size = 15;
        this.setControls();
        this.pulseAngle = 0;
    }

    draw() {
        this.pulseAngle += 0.1;
        const pulseSize = this.size + Math.sin(this.pulseAngle) * 3;

        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.strokeStyle = this.color;
        ctx.arc(this.x, this.y, pulseSize, 0, 2 * Math.PI);
        ctx.stroke();

        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0055';
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    checkBounds() {
        if ((this.x + this.size) >= width) {
            this.x = width - this.size;
        }
        if ((this.x - this.size) <= 0) {
            this.x = this.size;
        }
        if ((this.y + this.size) >= height) {
            this.y = height - this.size;
        }
        if ((this.y - this.size) <= 0) {
            this.y = this.size;
        }
    }

    setControls() {
        window.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'a':
                case 'A':
                case 'ArrowLeft':
                    this.x -= this.velX;
                    break;
                case 'd':
                case 'D':
                case 'ArrowRight':
                    this.x += this.velX;
                    break;
                case 'w':
                case 'W':
                case 'ArrowUp':
                    this.y -= this.velY;
                    break;
                case 's':
                case 'S':
                case 'ArrowDown':
                    this.y += this.velY;
                    break;
            }
        });
    }

    collisionDetect() {
        for (const ball of balls) {
            if (ball.exists) {
                const dx = this.x - ball.x;
                const dy = this.y - ball.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.size + ball.size) {
                    ball.exists = false;
                    ballCount--;
                    scoreDisplay.textContent = ballCount;
                    this.createExplosion(ball.x, ball.y, ball.color);
                }
            }
        }
    }

    createExplosion(x, y, color) {
        for (let i = 0; i < 20; i++) {
            particles.push(new Particle(x, y, color));
        }
    }
}

function spawnBalls(num) {
    for (let i = 0; i < num; i++) {
        const size = random(10, 20);
        let ball = new Ball(
            random(0 + size, width - size),
            random(0 + size, height - size),
            random(-7, 7),
            random(-7, 7),
            randomRGB(),
            size
        );
        balls.push(ball);
        ballCount++;
    }
    scoreDisplay.textContent = ballCount;
}

const evil = new EvilCircle(random(0, width), random(0, height));
spawnBalls(25);

addBallsBtn.addEventListener('click', () => {
    spawnBalls(10);
});

function loop() {
    // Semi-transparent background for trail effect
    ctx.fillStyle = 'rgba(13, 17, 23, 0.3)';
    ctx.fillRect(0, 0, width, height);

    for (const ball of balls) {
        if (ball.exists) {
            ball.draw();
            ball.update();
            ball.collisionDetect();
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        if (p.life <= 0) {
            particles.splice(i, 1);
        } else {
            p.draw();
            p.update();
        }
    }

    evil.draw();
    evil.checkBounds();
    evil.collisionDetect();

    requestAnimationFrame(loop);
}

loop();
