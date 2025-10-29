const gameBoard = document.getElementById('game-board');
const player = document.getElementById('player');
const scoreDisplay = document.getElementById('score');

let playerPosition = 275;
let score = 0;
let aliens = [];
let gameTimerId;
let alienMoveDirection = 1;
let aliensMoveTimerId;

function movePlayer(e) {
    switch (e.key) {
        case 'ArrowLeft':
            if (playerPosition > 0) {
                playerPosition -= 15;
                player.style.left = playerPosition + 'px';
            }
            break;
        case 'ArrowRight':
            if (playerPosition < 550) {
                playerPosition += 15;
                player.style.left = playerPosition + 'px';
            }
            break;
    }
}

document.addEventListener('keydown', movePlayer);

function createAliens() {
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 10; j++) {
            const alien = document.createElement('div');
            alien.classList.add('alien');
            alien.style.left = j * 50 + 'px';
            alien.style.top = i * 50 + 'px';
            gameBoard.appendChild(alien);
            aliens.push(alien);
        }
    }
}

createAliens();

function moveAliens() {
    const leftAlien = aliens[0].style.left;
    const rightAlien = aliens[aliens.length - 1].style.left;
    const leftAlienVal = parseInt(leftAlien.replace('px', ''));
    const rightAlienVal = parseInt(rightAlien.replace('px', ''));

    if (rightAlienVal > 560 || leftAlienVal < 0) {
        alienMoveDirection *= -1;
        for (let i = 0; i < aliens.length; i++) {
            aliens[i].style.top = parseInt(aliens[i].style.top.replace('px', '')) + 20 + 'px';
        }
    }

    for (let i = 0; i < aliens.length; i++) {
        aliens[i].style.left = parseInt(aliens[i].style.left.replace('px', '')) + alienMoveDirection * 5 + 'px';

        // Check for game over
        const alienRect = aliens[i].getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            alienRect.left < playerRect.right &&
            alienRect.right > playerRect.left &&
            alienRect.top < playerRect.bottom &&
            alienRect.bottom > playerRect.top
        ) {
            endGame(false);
        }

        if (parseInt(aliens[i].style.top.replace('px', '')) > 350) {
            endGame(false);
        }
    }
}

aliensMoveTimerId = setInterval(moveAliens, 500);

function shoot(e) {
    if (e.key === ' ') {
        let bullet = document.createElement('div');
        bullet.classList.add('bullet');
        bullet.style.left = playerPosition + 20 + 'px';
        bullet.style.bottom = '60px';
        gameBoard.appendChild(bullet);

        let bulletTimerId = setInterval(() => {
            let bulletPosition = parseInt(bullet.style.bottom);
            if (bulletPosition > 400) {
                clearInterval(bulletTimerId);
                if(bullet.parentElement) {
                    gameBoard.removeChild(bullet);
                }
            } else {
                bullet.style.bottom = bulletPosition + 10 + 'px';
                // Collision detection
                for (let i = aliens.length - 1; i >= 0; i--) {
                    let alien = aliens[i];
                     if (bullet && alien) {
                        const bulletRect = bullet.getBoundingClientRect();
                        const alienRect = alien.getBoundingClientRect();

                        if (
                            bulletRect.left < alienRect.right &&
                            bulletRect.right > alienRect.left &&
                            bulletRect.top < alienRect.bottom &&
                            bulletRect.bottom > alienRect.top
                        ) {
                            if (bullet.parentElement) {
                                gameBoard.removeChild(bullet);
                            }
                            if (alien.parentElement) {
                                gameBoard.removeChild(alien);
                            }
                            aliens.splice(i, 1);
                            score++;
                            scoreDisplay.textContent = 'Score: ' + score;
                            clearInterval(bulletTimerId);

                            if (aliens.length === 0) {
                                endGame(true);
                            }
                        }
                    }
                }
            }
        }, 100);
    }
}

function endGame(isWin) {
    clearInterval(aliensMoveTimerId);
    document.removeEventListener('keydown', movePlayer);
    document.removeEventListener('keydown', shoot);
    const message = document.createElement('div');
    message.style.position = 'absolute';
    message.style.top = '150px';
    message.style.left = '200px';
    message.style.fontSize = '40px';
    message.style.color = 'white';
    message.style.backgroundColor = 'black';
    message.style.padding = '20px';
    if (isWin) {
        message.textContent = 'You Win!';
    } else {
        message.textContent = 'Game Over!';
    }
    gameBoard.appendChild(message);
}

document.addEventListener('keydown', shoot);
