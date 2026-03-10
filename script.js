// ─── Scroll Reveal ────────────────────────────────────────────────────────────
const reveals = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
    }
  });
}, { threshold: 0.1 });

reveals.forEach(el => revealObserver.observe(el));


// ─── Waitlist Signup ──────────────────────────────────────────────────────────
function handleSignup() {
  const input = document.getElementById('email-input');
  const successMsg = document.getElementById('success-msg');

  if (input.value && input.value.includes('@')) {
    input.style.borderColor = 'var(--accent2)';
    successMsg.style.display = 'block';
    input.value = '';
    input.placeholder = "You're on the list!";
  } else {
    input.style.borderColor = 'var(--danger)';
    input.focus();
  }
}

document.getElementById('email-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSignup();
});


// ─── Particle Background ──────────────────────────────────────────────────────
(function () {
  const canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  canvas.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none;
    z-index: 0;
    opacity: 0.45;
  `;
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const COUNT = 72;
  const ACCENT   = '0,229,255';
  const ACCENT2  = '127,255,110';

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function randomParticle() {
    const isGreen = Math.random() < 0.25;
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.15,
      color: isGreen ? ACCENT2 : ACCENT,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.012 + Math.random() * 0.018,
    };
  }

  for (let i = 0; i < COUNT; i++) particles.push(randomParticle());

  // Connection line distance threshold
  const LINK_DIST = 120;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connection lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const opacity = (1 - dist / LINK_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${a.color},${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      p.pulse += p.pulseSpeed;
      const breathe = 0.85 + 0.15 * Math.sin(p.pulse);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * breathe, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha * breathe})`;
      ctx.fill();

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;
    });

    requestAnimationFrame(draw);
  }

  draw();
})();


// ─── Live Dashboard Simulation ────────────────────────────────────────────────
(function () {
  const pipelines = [
    { name: 'main → production',   branch: 'build:prod',     statuses: ['PASSED','PASSED','PASSED'] },
    { name: 'feat/auth-refactor',  branch: 'test:unit',      statuses: ['RUNNING','PASSED','FAILED','RUNNING'] },
    { name: 'fix/payment-edge',    branch: 'deploy:staging', statuses: ['FAILED','RUNNING','PASSED','FAILED'] },
    { name: 'chore/deps-update',   branch: 'build:ci',       statuses: ['PASSED','PASSED','RUNNING','PASSED'] },
  ];

  // Track index per pipeline for cycling
  const stateIdx = [0, 0, 0, 0];
  const timers   = [0, 0, 0, 0];

  // Durations: how long each status "runs" (ms)
  const durations = {
    RUNNING: () => 4000 + Math.random() * 3000,
    PASSED:  () => 6000 + Math.random() * 4000,
    FAILED:  () => 5000 + Math.random() * 3000,
  };

  function dotClass(status) {
    if (status === 'PASSED')  return 'green';
    if (status === 'RUNNING') return 'yellow';
    return 'red';
  }

  function statusClass(status) {
    if (status === 'PASSED')  return 'pass';
    if (status === 'RUNNING') return 'running';
    return 'fail';
  }

  function fakeTime() {
    const m = Math.floor(Math.random() * 3);
    const s = Math.floor(Math.random() * 59) + 1;
    return m > 0 ? `${m}m ${String(s).padStart(2,'0')}s` : `0m ${String(s).padStart(2,'0')}s`;
  }

  function updateRow(i) {
    const rows = document.querySelectorAll('.db-pipeline');
    if (!rows[i]) return;

    const p      = pipelines[i];
    const status = p.statuses[stateIdx[i] % p.statuses.length];
    const row    = rows[i];

    // Flash the row briefly
    row.style.transition = 'background 0.3s';
    row.style.background = 'rgba(0,229,255,0.05)';
    setTimeout(() => { row.style.background = ''; }, 600);

    // Update dot
    const dot = row.querySelector('.db-pipe-dot');
    dot.className = `db-pipe-dot ${dotClass(status)}`;

    // Update meta (time)
    const meta = row.querySelector('.db-pipe-meta');
    const timeStr = status === 'RUNNING' ? 'running…' : fakeTime();
    meta.textContent = `${p.branch} · ${timeStr}`;

    // Update status badge
    const badge = row.querySelector('.db-pipe-status');
    badge.className = `db-pipe-status ${statusClass(status)}`;
    badge.textContent = status;

    // Schedule next update
    stateIdx[i]++;
    const delay = durations[status]();
    timers[i] = setTimeout(() => updateRow(i), delay);
  }

  // Stagger initial starts so they don't all change at once
  pipelines.forEach((_, i) => {
    setTimeout(() => updateRow(i), 1500 + i * 1800);
  });


  // ── Live metric counters (subtle random drift) ────────────────────────────
  const metricEls = document.querySelectorAll('.db-metric-val');

  function driftMetric() {
    if (!metricEls.length) return;

    // Alert time: 1.4s – 2.2s
    const alertVal = (1.4 + Math.random() * 0.8).toFixed(1);
    metricEls[0].innerHTML = `${alertVal}<span>s</span>`;

    // Latency: 9ms – 16ms
    const latVal = Math.floor(9 + Math.random() * 7);
    metricEls[1].innerHTML = `${latVal}<span>ms</span>`;

    // Incidents: mostly 0, occasionally 1
    const incidents = Math.random() < 0.85 ? 0 : 1;
    metricEls[2].innerHTML = `${incidents}`;

    setTimeout(driftMetric, 3500 + Math.random() * 2000);
  }

  setTimeout(driftMetric, 3000);


  // ── Sparkline redraw (animates the chart line upward/downward slightly) ────
  const sparkLine = document.querySelector('.spark-line');
  const sparkFill = document.querySelector('.spark-fill');

  if (sparkLine && sparkFill) {
    const basePoints = [42,38,30,32,22,26,16,20,12,16,8,11,5,8,3];
    let tick = 0;

    function animateSparkline() {
      tick++;
      // Shift points left, add new point on right
      const shifted = basePoints.slice(1);
      const last = shifted[shifted.length - 1];
      const next = Math.max(1, Math.min(55, last + (Math.random() - 0.48) * 6));
      shifted.push(Math.round(next));

      // Replace in basePoints array
      basePoints.length = 0;
      shifted.forEach(v => basePoints.push(v));

      const xs = [0,24,48,72,96,120,144,168,192,216,240,264,288,312,340];
      const pts = xs.map((x, i) => `${x},${basePoints[i]}`).join(' L');

      sparkLine.setAttribute('d', `M${pts}`);
      sparkFill.setAttribute('d', `M${pts} L340,60 L0,60 Z`);

      // Update success rate display subtly
      const chartVal = document.querySelector('.db-chart-value');
      if (chartVal) {
        const rate = (97.2 + Math.random() * 1.8).toFixed(1);
        const delta = (1.5 + Math.random() * 1.2).toFixed(1);
        chartVal.innerHTML = `${rate}% <span class="db-up">↑ ${delta}%</span>`;
      }

      setTimeout(animateSparkline, 1800);
    }

    setTimeout(animateSparkline, 2000);
  }

})();


// ─── Pricing Modal ────────────────────────────────────────────────────────────
function openModal(plan, price, features) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-badge').textContent = plan;
  document.getElementById('modal-plan-name').textContent = plan;
  document.getElementById('modal-sub').textContent = price;
  document.getElementById('modal-success').style.display = 'none';
  document.getElementById('modal-submit').style.display = 'block';

  // Render feature list
  const featuresList = document.getElementById('modal-features');
  featuresList.innerHTML = (features || []).map(f => `<li>${f}</li>`).join('');

  // Clear fields
  ['modal-name','modal-email','modal-company'].forEach(id => {
    document.getElementById(id).value = '';
    document.getElementById(id).style.borderColor = '';
  });
  document.getElementById('modal-team').value = '';

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  setTimeout(() => document.getElementById('modal-name').focus(), 300);
}

function closeModal(e) {
  // If clicking overlay background (not modal itself), close
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.getElementById('modal-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }
});

function submitModal() {
  const name    = document.getElementById('modal-name');
  const email   = document.getElementById('modal-email');
  const company = document.getElementById('modal-company');
  const team    = document.getElementById('modal-team');

  let valid = true;

  // Simple validation
  [name, email, company].forEach(el => {
    el.style.borderColor = '';
    if (!el.value.trim()) {
      el.style.borderColor = 'var(--danger)';
      valid = false;
    }
  });

  if (email.value && !email.value.includes('@')) {
    email.style.borderColor = 'var(--danger)';
    valid = false;
  }

  if (!valid) return;

  // Success state
  const submitBtn = document.getElementById('modal-submit');
  submitBtn.textContent = 'Sending…';
  submitBtn.style.opacity = '0.7';

  setTimeout(() => {
    submitBtn.style.display = 'none';
    document.getElementById('modal-success').style.display = 'block';

    // Auto-close after 2.5s
    setTimeout(() => {
      document.getElementById('modal-overlay').classList.remove('open');
      document.body.style.overflow = '';
      submitBtn.textContent = 'Reserve my spot →';
      submitBtn.style.opacity = '1';
    }, 2500);
  }, 900);
}