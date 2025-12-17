// --- CẤU HÌNH & BIẾN ---
const holes = document.querySelectorAll('.hole');
const scoreBoard = document.querySelector('.score');
const timeDisplay = document.querySelector('.time-left');
const moles = document.querySelectorAll('.mole');
const startBtn = document.querySelector('.start-btn');

// Modal Elements
const modal = document.getElementById('modal-overlay');
const finalScoreEl = document.getElementById('final-score');
const modalMessage = document.getElementById('modal-message');

// Âm thanh
const hitSound = document.getElementById('hitSound');
const popSound = document.getElementById('popSound');
const bgMusic = document.getElementById('bgMusic');
bgMusic.volume = 0.3;

// Game State
let lastHole;
let timeUp = false;
let score = 0;
let gameTime = 30;
let countdown;
let popMin = 600; 
let popMax = 1200; 

// --- KHO HÌNH ẢNH (SVG Data URIs) ---
// Mỗi lần chơi mới sẽ chọn 1 trong các con vật này
const moleSkins = [
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐹</text></svg>")`, // Hamster
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐰</text></svg>")`, // Thỏ
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦊</text></svg>")`, // Cáo
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐻</text></svg>")`, // Gấu
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐼</text></svg>")`, // Gấu trúc
    `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🦁</text></svg>")`  // Sư tử
];

// --- CÁC HÀM CHỨC NĂNG ---

function randomTime(min, max) {
    return Math.round(Math.random() * (max - min) + min);
}

function randomHole(holes) {
    const idx = Math.floor(Math.random() * holes.length);
    const hole = holes[idx];
    if (hole === lastHole) {
        return randomHole(holes);
    }
    lastHole = hole;
    return hole;
}

// Hàm đổi giao diện (Skin) ngẫu nhiên
function setRandomSkin() {
    const randomSkin = moleSkins[Math.floor(Math.random() * moleSkins.length)];
    // Gán giá trị vào biến CSS --mole-image
    document.documentElement.style.setProperty('--mole-image', randomSkin);
}

function peep() {
    const time = randomTime(popMin, popMax);
    const hole = randomHole(holes);
    
    hole.classList.add('up');
    // Chỉ phát tiếng nếu game chưa kết thúc
    if (!timeUp) playSound(popSound);

    setTimeout(() => {
        hole.classList.remove('up');
        if (!timeUp) peep();
    }, time);
}

function startGame() {
    // Ẩn modal nếu đang hiện
    modal.classList.add('hidden');
    
    // Đổi hình ảnh cho ván mới
    setRandomSkin();

    // Reset thông số
    scoreBoard.textContent = 0;
    timeDisplay.textContent = 30;
    score = 0;
    timeUp = false;
    lastHole = null;
    popMin = 600;
    popMax = 1200;
    gameTime = 30;

    startBtn.disabled = true;
    startBtn.textContent = "Đang chơi...";
    
    bgMusic.currentTime = 0;
    bgMusic.play().catch(()=>console.log("Cần click để phát nhạc"));

    peep();
    
    // Đếm ngược
    countdown = setInterval(() => {
        gameTime--;
        timeDisplay.textContent = gameTime;
        if (gameTime <= 0) {
            clearInterval(countdown);
            gameOver();
        }
    }, 1000);
}

function gameOver() {
    timeUp = true;
    startBtn.disabled = false;
    startBtn.textContent = "BẮT ĐẦU!";
    bgMusic.pause();

    // Hiển thị Popup kết quả
    showModal();
}

function showModal() {
    finalScoreEl.textContent = score;
    
    // Thông điệp tùy chỉnh theo điểm số
    if (score < 10) {
        modalMessage.textContent = "Cần nhanh tay hơn nữa nha! 😅";
    } else if (score < 25) {
        modalMessage.textContent = "Bạn chơi khá đấy! 🔥";
    } else {
        modalMessage.textContent = "Đỉnh của chóp! Thần sầu! 🏆";
    }

    modal.classList.remove('hidden');
}

// Hàm gọi từ nút "Chơi lại" trong Modal
function closeModalAndRestart() {
    startGame();
}

function bonk(e) {
    if(!e.isTrusted) return; 
    
    score++;
    this.classList.add('whacked');
    this.parentNode.classList.remove('up');
    scoreBoard.textContent = score;
    
    playSound(hitSound);

    setTimeout(() => {
        this.classList.remove('whacked');
    }, 300);

    // Tăng độ khó
    if (score > 0 && score % 5 === 0) {
        popMin = Math.max(200, popMin - 50);
        popMax = Math.max(400, popMax - 80);
    }
}

function playSound(audioElement) {
    audioElement.currentTime = 0;
    audioElement.play();
}

moles.forEach(mole => mole.addEventListener('click', bonk));
