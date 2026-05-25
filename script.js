// ================================
// Dompet Digital - Arif Utomo
// ================================
let transactions = [];

document.addEventListener('DOMContentLoaded', () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  loadFromStorage();

  if (isLoggedIn === 'true') {
    showDashboard();
  } else {
    showLogin();
  }
});

function register() {
  const user = document.getElementById('reg-username').value.trim();
  const pass = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;

  const errorMsg = document.getElementById('reg-error');
  const successMsg = document.getElementById('reg-success');

  if (!user || !pass || !confirm) {
    errorMsg.innerText = "⚠️ Semua field harus diisi!";
    successMsg.innerText = '';
    return;
  }

  if (pass.length < 6) {
    errorMsg.innerText = "⚠️ Password minimal 6 karakter!";
    successMsg.innerText = '';
    return;
  }

  if (pass !== confirm) {
    errorMsg.innerText = "⚠️ Password tidak cocok!";
    successMsg.innerText = '';
    return;
  }

  localStorage.setItem('user_username', user);
  localStorage.setItem('user_password', pass);

  errorMsg.innerText = '';
  successMsg.innerText = '✅ Akun berhasil dibuat! Silakan login.';

  setTimeout(() => {
    document.getElementById('reg-username').value = '';
    document.getElementById('reg-password').value = '';
    document.getElementById('reg-confirm').value = '';
    showLogin();
  }, 500);
}

function login() {
  const user = document.getElementById('login-username').value.trim();
  const pass = document.getElementById('login-password').value;
  const errorMsg = document.getElementById('login-error');

  const savedUser = localStorage.getItem('user_username');
  const savedPass = localStorage.getItem('user_password');

  if (user === savedUser && pass === savedPass) {
    localStorage.setItem('isLoggedIn', 'true');
    showDashboard();
    errorMsg.innerText = '';
  } else {
    errorMsg.innerText = '❌ Username atau password salah!';
  }
}

function showRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
  document.getElementById('reg-error').innerText = '';
  document.getElementById('reg-success').innerText = '';
}

function showLogin() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('login-error').innerText = '';
}

function logout() {
  localStorage.setItem('isLoggedIn', 'false');
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  showLogin();
}

function addTransaction() {
  const type = document.getElementById('type').value;
  const amount = Number(document.getElementById('amount').value);
  const desc = document.getElementById('desc').value.trim();
  const date = document.getElementById('date').value;

  if (!amount || amount <= 0 || !desc || !date) {
    alert('⚠️ Mohon isi semua data dengan lengkap!');
    return;
  }

  const transaction = {
    id: Date.now(),
    type,
    amount,
    desc,
    date
  };

  transactions.push(transaction);
  saveToStorage();

  document.getElementById('amount').value = '';
  document.getElementById('desc').value = '';

  alert('✅ Data berhasil disimpan!');
  updateUI();
}

function deleteTransaction(id) {
  if (!confirm('⚠️ Yakin ingin menghapus data ini?')) return;

  transactions = transactions.filter(t => t.id !== id);
  saveToStorage();
  updateUI();
}

function saveToStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadFromStorage() {
  const stored = localStorage.getItem('transactions');
  if (stored) {
    try {
      transactions = JSON.parse(stored) || [];
    } catch {
      transactions = [];
    }
  } else {
    transactions = [];
  }
}

function calculateTotals(filter) {
  let income = 0;
  let expense = 0;
  const now = new Date();

  transactions.forEach(t => {
    const tDate = new Date(t.date);
    let match = false;

    if (filter === 'all') {
      match = true;
    } else if (filter === 'today') {
      match = tDate.toDateString() === now.toDateString();
    } else if (filter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      match = tDate >= weekAgo && tDate <= now;
    } else if (filter === 'month') {
      match = tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    }

    if (!match) return;

    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  });

  document.getElementById('total-income').innerText = formatRupiah(income);
  document.getElementById('total-expense').innerText = formatRupiah(expense);
  document.getElementById('total-balance').innerText = formatRupiah(income - expense);
}

function renderTable() {
  const filterEl = document.getElementById('filter-range');
  const filter = filterEl ? filterEl.value : 'all';
  const list = document.getElementById('transaction-list');

  if (list) list.innerHTML = '';

  const now = new Date();
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  sortedTransactions.forEach(t => {
    const tDate = new Date(t.date);
    let show = false;

    if (filter === 'all') {
      show = true;
    } else if (filter === 'today') {
      show = tDate.toDateString() === now.toDateString();
    } else if (filter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      show = tDate >= weekAgo && tDate <= now;
    } else if (filter === 'month') {
      show = tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    }

    if (!show) return;

    const typeClass = t.type === 'income' ? 'badge-in' : 'badge-out';
    const typeLabel = t.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    const amountColor = t.type === 'income' ? 'color: #48BB78;' : 'color: #F56565;';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${t.date}</td>
      <td>${escapeHtml(t.desc)}</td>
      <td><span class="badge ${typeClass}">${typeLabel}</span></td>
      <td style="font-weight: 700; ${amountColor}">${formatRupiah(t.amount)}</td>
      <td><button class="btn-hapus" onclick="deleteTransaction(${t.id})">🗑️ Hapus</button></td>
    `;
    list.appendChild(row);
  });

  if (list && list.children.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          <p>Belum ada transaksi. Silakan tambah transaksi baru!</p>
        </td>
      </tr>
    `;
  }

  calculateTotals(filter);
}

function formatRupiah(angka) {
  return 'Rp ' + Number(angka).toLocaleString('id-ID');
}

function showLoginScreen() {
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('dashboard-screen').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('dashboard-screen').classList.remove('hidden');

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('date');
  if (dateInput) dateInput.value = today;

  updateUI();
}

function updateUI() {
  renderTable();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

