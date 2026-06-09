// public/script.js
const socket = io(); // Ініціалізація підключення до сокету

const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');

// Робимо canvas на весь екран
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let drawing = false;
let current = { x: 0, y: 0 };

// Події миші для малювання
canvas.addEventListener('mousedown', onMouseDown);
canvas.addEventListener('mouseup', onMouseUp);
canvas.addEventListener('mouseout', onMouseUp);
canvas.addEventListener('mousemove', onMouseMove);

// Події для сенсорних екранів (мобільні)
canvas.addEventListener('touchstart', onTouchStart);
canvas.addEventListener('touchend', onTouchEnd);
canvas.addEventListener('touchmove', onTouchMove);

// Малювання лінії на полотні
function drawLine(x0, y0, x1, y1, emit) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = '#2c3e50'; // Колір лінії
    ctx.lineWidth = 3;           // Товщина
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.closePath();

    if (!emit) return; // Якщо малювання прийшло від сокету, не відправляємо назад

    // Відправляємо координати на сервер
    socket.emit('drawing', {
        x0: x0 / canvas.width,   // Нормалізуємо координати (від 0 до 1), 
        y0: y0 / canvas.height,  // щоб у користувачів з різними екранами
        x1: x1 / canvas.width,   // лінії відображалися однаково
        y1: y1 / canvas.height
    });
}

function onMouseDown(e) {
    drawing = true;
    current.x = e.clientX;
    current.y = e.clientY;
}

function onMouseUp(e) {
    if (!drawing) return;
    drawing = false;
    drawLine(current.x, current.y, e.clientX, e.clientY, true);
}

function onMouseMove(e) {
    if (!drawing) return;
    drawLine(current.x, current.y, e.clientX, e.clientY, true);
    current.x = e.clientX;
    current.y = e.clientY;
}

// Обробка тач-подій для мобільних
function onTouchStart(e) {
    drawing = true;
    const touch = e.touches[0];
    current.x = touch.clientX;
    current.y = touch.clientY;
}

function onTouchEnd(e) {
    drawing = false;
}

function onTouchMove(e) {
    if (!drawing) return;
    const touch = e.touches[0];
    drawLine(current.x, current.y, touch.clientX, touch.clientY, true);
    current.x = touch.clientX;
    current.y = touch.clientY;
}

// Приймаємо дані від інших користувачів через сервер
// Приймаємо дані від інших користувачів через сервер
socket.on('drawing', (data) => {
    // Денормалізуємо координати під розмір екрану поточного користувача
    const x0 = data.x0 * canvas.width;
    const y0 = data.y0 * canvas.height;
    const x1 = data.x1 * canvas.width;
    const y1 = data.y1 * canvas.height;
    
    drawLine(x0, y0, x1, y1, false);
}); // <-- Ось тут мала бути закриваюча дужка з крапкою з комою );

// Адаптація під зміну розміру вікна
window.addEventListener('resize', () => {
    // При зміні розміру вікна canvas зазвичай очищується.
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
// d:
// cd D:\Web\idz1\whiteboard-app
//node server.js