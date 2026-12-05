let isOpened = false;

// 1. คลิกเปิดซองจดหมายครั้งแรก
function openEnvelope() {
  if (isOpened) return;
  isOpened = true;

  const envelope = document.getElementById('envelope');
  const subTitle = document.getElementById('subTitle');
  const makeWishBtn = document.getElementById('makeWishBtn');

  // เปิดฝาซอง และดันกระดาษคำอวยพรขึ้น
  envelope.classList.add('open');
  subTitle.innerText = "นี่คือคำอวยพรสำหรับคุณ ❤️";

  // เปิดเพลงประกอบอัตโนมัติเมื่อกดเปิดซอง
  if (!isPlaying) {
    toggleMusic();
  }

  // แสดงปุ่ม "อธิษฐานขอพร"
  setTimeout(() => {
    makeWishBtn.classList.remove('hidden');
  }, 1000);
}

// 2. สลับไปหน้าพิมพ์คำอธิษฐาน
function showWishForm() {
  document.getElementById('step1').classList.add('hidden');
  document.getElementById('step2').classList.remove('hidden');
  document.getElementById('makeWishBtn').classList.add('hidden');
  document.getElementById('subTitle').innerText = "พิมพ์คำอธิษฐาน แล้วกดส่งซองจดหมายขึ้นฟ้ากัน!";
}

// 3. กดส่งคำอธิษฐานขึ้นฟ้า
function sendWish(event) {
  event.stopPropagation();
  const wishText = document.getElementById('wishText').value;
  const envelope = document.getElementById('envelope');

  if (!wishText.trim()) {
    alert('กรุณาพิมพ์คำอธิษฐานก่อนส่งนะครับ ✨');
    return;
  }

  document.getElementById('subTitle').innerText = "คำอธิษฐานของคุณกำลังลอยขึ้นไปสู่ท้องฟ้า...";

  // ปิดซองจดหมาย
  envelope.classList.remove('open');
  envelope.classList.add('close');

  // สั่งให้ลอยขึ้นฟ้า
  setTimeout(() => {
    envelope.style.overflow = 'visible';
    envelope.classList.add('fly-away');
  }, 700);

  // สรุปผลสุดท้าย
  setTimeout(() => {
    document.getElementById('mainTitle').innerText = "✨ ส่งคำอธิษฐานสำเร็จ ✨";
    document.getElementById('subTitle').innerText = "ขอให้ทุกคำอธิษฐานของคุณเป็นจริงนะ! 🎉❤️";
  }, 3800);
}

// --- ระบบเสียงเพลง Happy Birthday แบบเดิม (Web Audio API) ---
let audioCtx = null;
let isPlaying = false;
let timeoutIds = [];

const notes = [
  { note: 'C4', duration: 0.4 }, { note: 'C4', duration: 0.2 },
  { note: 'D4', duration: 0.6 }, { note: 'C4', duration: 0.6 },
  { note: 'F4', duration: 0.6 }, { note: 'E4', duration: 1.0 },
  { note: 'C4', duration: 0.4 }, { note: 'C4', duration: 0.2 },
  { note: 'D4', duration: 0.6 }, { note: 'C4', duration: 0.6 },
  { note: 'G4', duration: 0.6 }, { note: 'F4', duration: 1.0 },
  { note: 'C4', duration: 0.4 }, { note: 'C4', duration: 0.2 },
  { note: 'C5', duration: 0.6 }, { note: 'A4', duration: 0.6 },
  { note: 'F4', duration: 0.6 }, { note: 'E4', duration: 0.6 },
  { note: 'D4', duration: 0.8 },
  { note: 'A#4', duration: 0.4 }, { note: 'A#4', duration: 0.2 },
  { note: 'A4', duration: 0.6 }, { note: 'F4', duration: 0.6 },
  { note: 'G4', duration: 0.6 }, { note: 'F4', duration: 1.2 }
];

const freqs = {
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'A#4': 466.16, 'C5': 523.25
};

function playTone(freq, duration, time) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  gain.gain.setValueAtTime(0.12, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + duration);
}

function playMelody() {
  if (!isPlaying) return;
  let now = audioCtx.currentTime;
  let totalTime = 0;

  notes.forEach(item => {
    playTone(freqs[item.note], item.duration, now + totalTime);
    totalTime += item.duration + 0.05;
  });

  const timer = setTimeout(() => {
    if (isPlaying) playMelody();
  }, totalTime * 1000);
  timeoutIds.push(timer);
}

function toggleMusic() {
  const musicBtn = document.getElementById('musicBtn');
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (isPlaying) {
    isPlaying = false;
    musicBtn.innerHTML = '🎵 เล่นเพลง';
    timeoutIds.forEach(id => clearTimeout(id));
    timeoutIds = [];
    if (audioCtx.state !== 'closed') audioCtx.suspend();
  } else {
    audioCtx.resume();
    isPlaying = true;
    musicBtn.innerHTML = '🔊 ปิดเพลง';
    playMelody();
  }
}

// --- Background Particle System (ประกายดาว) ---
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const particles = [];
for (let i = 0; i < 60; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 2 + 1,
    alpha: Math.random(),
    speed: Math.random() * 0.5 + 0.2
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.y -= p.speed;
    if (p.y < 0) p.y = canvas.height;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();