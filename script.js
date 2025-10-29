const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let score = 0;
let gameOver = false;

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    color: 'white',
    speed: 5,
    dx: 0,
    lives: 3
};

const invaderRowCount = 5;
const invaderColumnCount = 10;
const invaderWidth = 40;
const invaderHeight = 40;
const invaderPadding = 10;
const invaderOffsetTop = 30;
const invaderOffsetLeft = 30;
let invaderDirection = 1;
let invaderSpeed = 2;

const invaders = [];

for (let c = 0; c < invaderColumnCount; c++) {
    invaders[c] = [];
    for (let r = 0; r < invaderRowCount; r++) {
        const invaderX = (c * (invaderWidth + invaderPadding)) + invaderOffsetLeft;
        const invaderY = (r * (invaderHeight + invaderPadding)) + invaderOffsetTop;
        invaders[c][r] = { x: invaderX, y: invaderY, status: 1 };
    }
}

const bullet = {
    x: 0,
    y: 0,
    width: 5,
    height: 10,
    speed: 10,
    status: 0 // 0 = ready, 1 = fired
};

const invaderBullets = [];

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawInvaders() {
    for (let c = 0; c < invaderColumnCount; c++) {
        for (let r = 0; r < invaderRowCount; r++) {
            if (invaders[c][r].status === 1) {
                const invaderX = invaders[c][r].x;
                const invaderY = invaders[c][r].y;
                ctx.beginPath();
                ctx.rect(invaderX, invaderY, invaderWidth, invaderHeight);
                ctx.fillStyle = '#00ff00';
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawBullet() {
    if (bullet.status === 1) {
        ctx.beginPath();
        ctx.rect(bullet.x, bullet.y, bullet.width, bullet.height);
        ctx.fillStyle = 'red';
        ctx.fill();
        ctx.closePath();
    }
}

function drawInvaderBullets() {
    for (const invaderBullet of invaderBullets) {
        ctx.beginPath();
        ctx.rect(invaderBullet.x, invaderBullet.y, invaderBullet.width, invaderBullet.height);
        ctx.fillStyle = 'yellow';
        ctx.fill();
        ctx.closePath();
    }
}

function drawScore() {
    ctx.font = '20px Arial';
    ctx.fillStyle = 'white';
    ctx.fillText(`Score: ${score}`, 8, 20);
}

function drawLives() {
    ctx.font = '20px Arial';
    ctx.fillStyle = 'white';
    ctx.fillText(`Lives: ${player.lives}`, canvas.width - 85, 20);
}


function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function newPos() {
    player.x += player.dx;

    // Wall detection
    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

function moveBullet() {
    if (bullet.status === 1) {
        bullet.y -= bullet.speed;
        if (bullet.y < 0) {
            bullet.status = 0;
        }
    }
}

function moveInvaders() {
    let changeDirection = false;
    for (let c = 0; c < invaderColumnCount; c++) {
        for (let r = 0; r < invaderRowCount; r++) {
            const i = invaders[c][r];
            if (i.status === 1) {
                i.x += invaderSpeed * invaderDirection;
                if (i.x + invaderWidth > canvas.width || i.x < 0) {
                    changeDirection = true;
                }
                 if (i.y + invaderHeight > canvas.height - player.height) {
                    gameOver = true;
                }
            }
        }
    }

    if (changeDirection) {
        invaderDirection *= -1;
        for (let c = 0; c < invaderColumnCount; c++) {
            for (let r = 0; r < invaderRowCount; r++) {
                invaders[c][r].y += invaderHeight;
            }
        }
    }
}

function invaderShoot() {
    if (Math.random() < 0.01) {
        const activeInvaders = [];
        for (let c = 0; c < invaderColumnCount; c++) {
            for (let r = 0; r < invaderRowCount; r++) {
                if (invaders[c][r].status === 1) {
                    activeInvaders.push(invaders[c][r]);
                }
            }
        }

        if (activeInvaders.length > 0) {
            const randomInvader = activeInvaders[Math.floor(Math.random() * activeInvaders.length)];
            invaderBullets.push({
                x: randomInvader.x + invaderWidth / 2,
                y: randomInvader.y + invaderHeight,
                width: 5,
                height: 10,
                speed: 5
            });
        }
    }
}

function moveInvaderBullets() {
    for (const invaderBullet of invaderBullets) {
        invaderBullet.y += invaderBullet.speed;
    }
}

function collisionDetection() {
    let invadersDefeated = 0;
    for (let c = 0; c < invaderColumnCount; c++) {
        for (let r = 0; r < invaderRowCount; r++) {
            const i = invaders[c][r];
            if (i.status === 1) {
                // Check for collision between player's bullet and invader
                if (
                    bullet.status === 1 &&
                    bullet.x < i.x + invaderWidth &&
                    bullet.x + bullet.width > i.x &&
                    bullet.y < i.y + invaderHeight &&
                    bullet.y + bullet.height > i.y
                ) {
                    i.status = 0;
                    bullet.status = 0;
                    score += 10;
                }
            } else {
                invadersDefeated++;
            }
        }
    }

    if (invadersDefeated === invaderRowCount * invaderColumnCount) {
        gameOver = true;
    }

    // Check for collision between invader bullets and player
    for (const invaderBullet of invaderBullets) {
        if (
            invaderBullet.x < player.x + player.width &&
            invaderBullet.x + invaderBullet.width > player.x &&
            invaderBullet.y < player.y + player.height &&
            invaderBullet.y + invaderBullet.height > player.y
        ) {
            player.lives--;
            invaderBullets.splice(invaderBullets.indexOf(invaderBullet), 1);
            if (player.lives === 0) {
                gameOver = true;
            }
        }
    }
}

function update() {
    if (gameOver) {
        ctx.font = '50px Arial';
        ctx.fillStyle = 'white';
        if (player.lives === 0) {
            ctx.fillText('Game Over', canvas.width / 2 - 150, canvas.height / 2);
        } else {
            ctx.fillText('You Win!', canvas.width / 2 - 120, canvas.height / 2);
        }
        return;
    }

    clear();
    drawPlayer();
    drawInvaders();
    drawBullet();
    drawInvaderBullets();
    drawScore();
    drawLives();
    newPos();
    moveBullet();
    moveInvaders();
    invaderShoot();
    moveInvaderBullets();
    collisionDetection();
    requestAnimationFrame(update);
}

function moveRight() {
    player.dx = player.speed;
}

function moveLeft() {
    player.dx = -player.speed;
}

function keyDown(e) {
    if (gameOver && e.key === 'Enter') {
        document.location.reload();
    }
    if (e.key === 'ArrowRight' || e.key === 'Right') {
        moveRight();
    } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
        moveLeft();
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        if (bullet.status === 0) {
            bullet.status = 1;
            bullet.x = player.x + player.width / 2 - bullet.width / 2;
            bullet.y = player.y;
        }
    }
}

function keyUp(e) {
    if (
        e.key === 'ArrowRight' ||
        e.key === 'Right' ||
        e.key === 'ArrowLeft' ||
        e.key === 'Left'
    ) {
        player.dx = 0;
    }
}

update();

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);
