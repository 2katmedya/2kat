const state = {
  gems: Number(localStorage.getItem('gems') || 20),
  coins: Number(localStorage.getItem('coins') || 100),
  xp: Number(localStorage.getItem('xp') || 0),
  level: Number(localStorage.getItem('level') || 1),
  bestScore: Number(localStorage.getItem('bestScore') || 0),
  streak: Number(localStorage.getItem('streak') || 0),
  activeBoost: localStorage.getItem('activeBoost') === 'true',
};

const missions = [
  { id: 'm1', text: '1 oyun tamamla', goal: 1, progress: 0, reward: { coins: 50 } },
  { id: 'm2', text: '200 skor yap', goal: 200, progress: 0, reward: { gems: 15 } },
  { id: 'm3', text: '3 perfect hit yap', goal: 3, progress: 0, reward: { coins: 100, gems: 10 } },
];

const shop = [
  { id: 'pack_small', name: 'Küçük Elmas Paketi', gives: { gems: 50 }, priceCoins: 200 },
  { id: 'boost_x2', name: '2x XP Güçlendirici', gives: { boost: true }, priceGems: 30 },
  { id: 'pack_premium', name: 'Premium Paket (Demo)', gives: { gems: 400, coins: 500 }, cashPrice: '₺99.99' },
];

const game = { running: false, time: 30, score: 0, health: 3, timerId: null, missId: null };
const $ = (id) => document.getElementById(id);
const screens = ['main', 'game', 'missions', 'store'];

function save() {
  localStorage.setItem('gems', String(state.gems));
  localStorage.setItem('coins', String(state.coins));
  localStorage.setItem('xp', String(state.xp));
  localStorage.setItem('level', String(state.level));
  localStorage.setItem('bestScore', String(state.bestScore));
  localStorage.setItem('streak', String(state.streak));
  localStorage.setItem('activeBoost', String(state.activeBoost));
}

function setScreen(name) {
  screens.forEach((s) => {
    const node = $(`screen-${s}`);
    if (node) node.classList.toggle('hidden', s !== name);
  });
}

function renderStats() {
  $('gems').textContent = state.gems;
  $('coins').textContent = state.coins;
  $('xp').textContent = state.xp;
  $('level').textContent = state.level;
  $('xp-next').textContent = state.level * 100;
  $('best-score').textContent = state.bestScore;
  $('streak').textContent = state.streak;
}

function gainXp(amount) {
  state.xp += amount * (state.activeBoost ? 2 : 1);
  while (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level += 1;
    state.gems += 10;
  }
}

function moveTarget() {
  const target = $('target');
  const arena = $('arena').getBoundingClientRect();
  const size = 70;
  const x = Math.random() * Math.max(1, arena.width - size);
  const y = Math.random() * Math.max(1, arena.height - size);
  target.style.left = `${x}px`;
  target.style.top = `${y}px`;
}

function renderMissions() {
  const ul = $('mission-list');
  ul.innerHTML = '';
  missions.forEach((m) => {
    const li = document.createElement('li');
    li.className = 'mission-item';
    li.textContent = `${m.text} (${Math.min(m.progress, m.goal)}/${m.goal}) ${m.progress >= m.goal ? '✅' : ''}`;
    ul.appendChild(li);
  });
}

function renderShop() {
  const grid = $('shop-grid');
  grid.innerHTML = '';
  shop.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'shop-item';
    const price = item.cashPrice || (item.priceGems ? `${item.priceGems}💎` : `${item.priceCoins}🪙`);
    row.innerHTML = `<div><strong>${item.name}</strong><br><small>Fiyat: ${price}</small></div>`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.type = 'button';
    btn.textContent = 'Satın Al';
    btn.addEventListener('click', () => buy(item));
    row.appendChild(btn);
    grid.appendChild(row);
  });
}

function buy(item) {
  if (item.cashPrice) return alert('Demo ödeme: Stripe/iyzico backend checkout endpointine bağlanacak.');
  if (item.priceCoins && state.coins < item.priceCoins) return alert('Yetersiz coin.');
  if (item.priceGems && state.gems < item.priceGems) return alert('Yetersiz elmas.');

  state.coins -= item.priceCoins || 0;
  state.gems -= item.priceGems || 0;
  state.coins += item.gives.coins || 0;
  state.gems += item.gives.gems || 0;
  if (item.gives.boost) state.activeBoost = true;
  save();
  renderStats();
}

function cleanupGameTimers() {
  clearInterval(game.timerId);
  clearInterval(game.missId);
  game.timerId = null;
  game.missId = null;
}

function endGame() {
  if (!game.running) return;
  game.running = false;
  cleanupGameTimers();

  state.coins += Math.floor(game.score / 2);
  gainXp(Math.floor(game.score / 3));
  missions[0].progress += 1;
  missions[1].progress += game.score;
  if (game.health === 3) missions[2].progress += 1;

  if (game.score > state.bestScore) {
    state.bestScore = game.score;
    state.streak += 1;
  } else {
    state.streak = 0;
  }

  save();
  renderStats();
  setScreen('main');
  alert(`Oyun bitti! Skor: ${game.score}`);
}

function startGame() {
  cleanupGameTimers();
  game.running = true;
  game.time = 30;
  game.score = 0;
  game.health = 3;

  $('score').textContent = '0';
  $('time').textContent = '30';
  $('health').textContent = '3';
  setScreen('game');
  moveTarget();

  game.timerId = setInterval(() => {
    game.time -= 1;
    $('time').textContent = String(game.time);
    if (game.time <= 0 || game.health <= 0) endGame();
  }, 1000);

  game.missId = setInterval(() => {
    if (!game.running) return;
    if (Math.random() > 0.62) {
      game.health -= 1;
      $('health').textContent = String(game.health);
      if (game.health <= 0) endGame();
    }
    moveTarget();
  }, 900);
}

function claimMissions() {
  missions.forEach((m) => {
    if (m.progress >= m.goal) {
      state.coins += m.reward.coins || 0;
      state.gems += m.reward.gems || 0;
      m.progress = 0;
    }
  });
  save();
  renderStats();
  renderMissions();
}

function wireEvents() {
  $('btn-start').addEventListener('click', startGame);
  $('btn-missions').addEventListener('click', () => {
    renderMissions();
    setScreen('missions');
  });
  $('btn-store').addEventListener('click', () => {
    renderShop();
    setScreen('store');
  });
  $('btn-end').addEventListener('click', endGame);
  $('btn-claim-all').addEventListener('click', claimMissions);
  $('target').addEventListener('click', () => {
    if (!game.running) return;
    game.score += 10;
    $('score').textContent = String(game.score);
    moveTarget();
  });
  document.querySelectorAll('[data-back]').forEach((button) => {
    button.addEventListener('click', () => setScreen('main'));
  });
}

window.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  renderStats();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
});
