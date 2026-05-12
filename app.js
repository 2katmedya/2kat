const state = {
  gems: Number(localStorage.getItem('gems') || 20),
  coins: Number(localStorage.getItem('coins') || 100),
  xp: Number(localStorage.getItem('xp') || 0),
  level: Number(localStorage.getItem('level') || 1),
  bestScore: Number(localStorage.getItem('bestScore') || 0),
  streak: Number(localStorage.getItem('streak') || 0),
  activeBoost: false,
};

const missions = [
  { id: 'm1', text: '1 oyun tamamla', goal: 1, progress: 0, reward: { coins: 50 } },
  { id: 'm2', text: '200 skor yap', goal: 200, progress: 0, reward: { gems: 15 } },
  { id: 'm3', text: '3 hedef kaçırmadan vur', goal: 3, progress: 0, reward: { coins: 100, gems: 10 } },
];

const shop = [
  { id: 'pack_small', name: 'Küçük Elmas Paketi', gives: { gems: 50 }, priceCoins: 200 },
  { id: 'boost_x2', name: '2x XP Güçlendirici', gives: { boost: true }, priceGems: 30 },
  { id: 'pack_premium', name: 'Premium Paket (Demo)', gives: { gems: 400, coins: 500 }, cashPrice: '₺99.99' },
];

let game = { running: false, time: 30, score: 0, health: 3, interval: null };

const el = (id) => document.getElementById(id);
const screens = ['main', 'game', 'missions', 'store'];

function save() {
  Object.entries(state).forEach(([k, v]) => localStorage.setItem(k, String(v)));
}

function setScreen(name) {
  screens.forEach((s) => el(`screen-${s}`).classList.toggle('hidden', s !== name));
}

function renderStats() {
  el('gems').textContent = state.gems;
  el('coins').textContent = state.coins;
  el('xp').textContent = state.xp;
  el('level').textContent = state.level;
  el('xp-next').textContent = state.level * 100;
  el('best-score').textContent = state.bestScore;
  el('streak').textContent = state.streak;
}

function gainXp(amount) {
  const mul = state.activeBoost ? 2 : 1;
  state.xp += amount * mul;
  while (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level++;
    state.gems += 10;
  }
}

function moveTarget() {
  const target = el('target');
  const arena = target.parentElement.getBoundingClientRect();
  const x = Math.random() * (arena.width - 70);
  const y = Math.random() * (arena.height - 70);
  target.style.transform = `translate(${x}px, ${y}px)`;
}

function startGame() {
  game = { running: true, time: 30, score: 0, health: 3, interval: null };
  el('score').textContent = '0';
  el('time').textContent = '30';
  el('health').textContent = '3';
  setScreen('game');
  moveTarget();

  game.interval = setInterval(() => {
    game.time -= 1;
    el('time').textContent = String(game.time);
    if (Math.random() > 0.65) {
      game.health -= 1;
      el('health').textContent = String(game.health);
    }
    moveTarget();
    if (game.time <= 0 || game.health <= 0) endGame();
  }, 1000);
}

function endGame() {
  if (!game.running) return;
  game.running = false;
  clearInterval(game.interval);

  state.coins += Math.floor(game.score / 2);
  gainXp(Math.floor(game.score / 3));
  missions[0].progress += 1;
  missions[1].progress += game.score;
  if (game.health >= 3) missions[2].progress += 1;

  if (game.score > state.bestScore) {
    state.bestScore = game.score;
    state.streak += 1;
  } else {
    state.streak = 0;
  }

  save();
  renderStats();
  alert(`Oyun bitti! Skor: ${game.score}`);
  setScreen('main');
}

function renderMissions() {
  const ul = el('mission-list');
  ul.innerHTML = '';
  missions.forEach((m) => {
    const li = document.createElement('li');
    const done = m.progress >= m.goal;
    li.textContent = `${m.text} (${Math.min(m.progress, m.goal)}/${m.goal}) ${done ? '✅' : ''}`;
    ul.appendChild(li);
  });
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

function renderShop() {
  const grid = el('shop-grid');
  grid.innerHTML = '';
  shop.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'shop-item';
    const price = item.cashPrice || (item.priceGems ? `${item.priceGems}💎` : `${item.priceCoins}🪙`);
    row.innerHTML = `<div><strong>${item.name}</strong><br><small>Fiyat: ${price}</small></div>`;
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = 'Satın Al';
    b.onclick = () => buy(item);
    row.appendChild(b);
    grid.appendChild(row);
  });
}

function buy(item) {
  if (item.cashPrice) {
    alert('Demo ödeme: Backend ile Stripe/iyzico checkout endpointine bağlayın.');
    return;
  }
  if (item.priceCoins && state.coins < item.priceCoins) return alert('Yetersiz coin.');
  if (item.priceGems && state.gems < item.priceGems) return alert('Yetersiz elmas.');

  state.coins -= item.priceCoins || 0;
  state.gems -= item.priceGems || 0;
  state.gems += item.gives.gems || 0;
  state.coins += item.gives.coins || 0;
  if (item.gives.boost) state.activeBoost = true;
  save();
  renderStats();
}

el('btn-start').onclick = startGame;
el('btn-missions').onclick = () => {
  renderMissions();
  setScreen('missions');
};
el('btn-store').onclick = () => {
  renderShop();
  setScreen('store');
};
el('btn-claim-all').onclick = claimMissions;
el('btn-end').onclick = endGame;
Array.from(document.querySelectorAll('[data-back]')).forEach((b) => (b.onclick = () => setScreen('main')));
el('target').onclick = () => {
  if (!game.running) return;
  game.score += 10;
  el('score').textContent = String(game.score);
  moveTarget();
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

renderStats();
