const ZIG_RATE = 28.4;
let currentEscrowId = 'VB-2025-XXXXXX';

function genEscrowId() {
  return 'VB-2025-' + Math.floor(Math.random() * 900000 + 100000);
}

async function createEscrow() {
  const buyer = document.getElementById('buyerName').value.trim();
  const seller = document.getElementById('sellerName').value.trim();
  const usd = parseFloat(document.getElementById('amountUSD').value) || 0;
  const zig = parseFloat(document.getElementById('amountZIG').value) || 0;
  const payMethod = document.getElementById('payMethod').value;
  const phone = document.getElementById('phone').value.trim();

  if (!buyer || !seller || usd <= 0) {
    showToast('⚠️ Please fill in all fields first!');
    return;
  }

  const response = await fetch('/api/escrow', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      buyerName: buyer,
      sellerName: seller,
      amountUSD: usd,
      amountZIG: zig,
      payMethod,
      phone
    })
  });

  const data = await response.json();

  if (!response.ok) {
    showToast(data.error || 'Unable to create escrow deal.');
    return;
  }

  currentEscrowId = data.escrowId;
  document.getElementById('escrowIdDisplay').textContent = currentEscrowId;
  document.getElementById('modalEscrowId').textContent = currentEscrowId;
  document.getElementById('trackerUSD').textContent = `$${data.amountUSD.toFixed(2)} USD`;
  document.getElementById('trackerZIG').textContent = `≈ ZiG ${data.amountZIG.toLocaleString()}`;
  document.getElementById('rateDisplay').textContent = `Rate: ${data.rate}`;

  document.getElementById('escrowModal').classList.add('open');
  animateStatus();
}

function animateStatus() {
  const dots = document.querySelectorAll('.status-dot');
  const texts = document.querySelectorAll('.status-text');
  let i = 0;
  dots.forEach(d => { d.className = 'status-dot pending'; });
  texts.forEach(t => t.classList.add('muted'));

  function nextStep() {
    if (i > 0) {
      dots[i - 1].className = 'status-dot done';
      dots[i - 1].textContent = '✓';
      texts[i - 1].classList.remove('muted');
    }
    if (i < dots.length) {
      dots[i].className = 'status-dot active';
      i++;
      setTimeout(nextStep, 800);
    }
  }

  nextStep();
}

function closeModal() {
  document.getElementById('escrowModal').classList.remove('open');
}

function copyEscrowId() {
  navigator.clipboard.writeText(currentEscrowId).catch(() => {});
  showToast('✅ Escrow ID copied!');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function convertCurrency(from) {
  if (from === 'usd') {
    const usd = parseFloat(document.getElementById('amountUSD').value) || 0;
    document.getElementById('amountZIG').value = Math.round(usd * ZIG_RATE);
  } else {
    const zig = parseFloat(document.getElementById('amountZIG').value) || 0;
    document.getElementById('amountUSD').value = (zig / ZIG_RATE).toFixed(2);
  }
}

function updateConverter(from) {
  if (from === 'usd') {
    const v = parseFloat(document.getElementById('convUSD').value) || 0;
    document.getElementById('convZIG').value = Math.round(v * ZIG_RATE);
  } else {
    const v = parseFloat(document.getElementById('convZIG').value) || 0;
    document.getElementById('convUSD').value = (v / ZIG_RATE).toFixed(2);
  }
}

function refreshRate() {
  showToast('↻ Rate refreshed: 1 USD = 28.4 ZiG');
}

function simulateUpload() {
  const panel = document.getElementById('verifyResult');
  panel.style.display = 'none';
  panel.classList.remove('visible');
  showToast('🔍 Gemini 3.1 analyzing receipt...');
  setTimeout(() => {
    panel.classList.add('visible');
    panel.style.display = 'block';
  }, 1800);
}

const chatMessages = [
  { type: 'sent', text: 'Did the seller get notified?' },
  { type: 'bot', text: '📲 Yes! @solar_panel_zw has been notified. Awaiting delivery confirmation. You have 48 hours to confirm receipt.' },
  { type: 'sent', text: 'Item delivered and looks great!' },
  { type: 'bot', text: '🎉 <strong>Deal Complete!</strong><br>$50.00 released to @solar_panel_zw<br>TXN: ECO-7841932<br><br>Thank you for using Vimba AI. Rate your experience below.' },
];
let chatIdx = 0;

function addChatMsg() {
  if (chatIdx >= chatMessages.length) {
    showToast('✅ Chat simulation complete!');
    return;
  }

  const message = chatMessages[chatIdx++];
  const body = document.getElementById('chatBody');
  const div = document.createElement('div');
  div.className = 'msg ' + message.type;
  div.innerHTML = message.text + '<div class="msg-time">' + getTime() + '</div>';
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function getTime() {
  const d = new Date();
  return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
}

window.addEventListener('scroll', () => {
  let currentSection = '';
  document.querySelectorAll('section[id]').forEach((section) => {
    if (window.scrollY >= section.offsetTop - 100) {
      currentSection = section.id;
    }
  });
  document.querySelectorAll('.nav-links a').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + currentSection);
  });
});
