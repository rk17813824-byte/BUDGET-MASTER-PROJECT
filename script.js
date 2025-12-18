// BudgetMaster - script.js
const LS_KEY = 'budgetmaster_transactions_v1';

window.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const balanceEl = document.getElementById('balance');
  const moneyPlusEl = document.getElementById('money-plus');
  const moneyMinusEl = document.getElementById('money-minus');
  const listEl = document.getElementById('list');
  const form = document.getElementById('form');
  const textInput = document.getElementById('text');
  const amountInput = document.getElementById('amount');
  const categoryInput = document.getElementById('category');
  const typeSelect = document.getElementById('type');

  // load state
  let transactions = loadTransactions();

  // initialize UI
  init();

  // form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = textInput.value.trim();
    let amount = parseFloat(amountInput.value);
    const type = typeSelect.value; // 'income' or 'expense'
    const category = categoryInput.value;

    if (!text || isNaN(amount) || amount <= 0) {
      alert('Please enter valid description and positive amount.');
      return;
    }

    // convert to sign: income positive, expense negative
    if (type === 'expense') amount = -Math.abs(amount);
    else amount = Math.abs(amount);

    const transaction = {
      id: Date.now() + Math.random().toString(36).slice(2,7),
      text, amount, category, created: Date.now()
    };

    transactions.push(transaction);
    saveTransactions(transactions);
    addTransactionDOM(transaction);
    updateValues();
    form.reset();
    // set focus back to description
    textInput.focus();
  });

  // add existing transactions to DOM
  function init(){
    listEl.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateValues();
  }

  function addTransactionDOM(transaction){
    const item = document.createElement('li');
    item.classList.add(transaction.amount < 0 ? 'expense' : 'income');

    const sign = transaction.amount < 0 ? '-' : '+';
    const absAmount = Math.abs(transaction.amount).toFixed(2);

    item.innerHTML = `
      <div class="desc">
        <strong>${escapeHtml(transaction.text)}</strong>
        <div style="font-size:12px;color:#6b7280">${escapeHtml(transaction.category)} • ${new Date(transaction.created).toLocaleString()}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700">${sign}₹${absAmount}</div>
        <button aria-label="delete" data-id="${transaction.id}">Delete</button>
      </div>
    `;
    listEl.prepend(item);
  }

  // click delete (event delegation)
  listEl.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
      const id = e.target.dataset.id;
      if (!id) return;
      if (!confirm('Delete this transaction?')) return;
      transactions = transactions.filter(t => t.id !== id);
      saveTransactions(transactions);
      init();
    }
  });

  // calculations
  function updateValues(){
    const amounts = transactions.map(t => t.amount);
    const total = amounts.reduce((a,b) => a + b, 0);
    const income = amounts.filter(a => a > 0).reduce((a,b) => a + b, 0);
    const expense = amounts.filter(a => a < 0).reduce((a,b) => a + b, 0) * -1;

    balanceEl.textContent = `₹${total.toFixed(2)}`;
    moneyPlusEl.textContent = `+₹${income.toFixed(2)}`;
    moneyMinusEl.textContent = `-₹${expense.toFixed(2)}`;
  }

  // localStorage helpers
  function loadTransactions(){
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('Failed to load transactions:', e);
      return [];
    }
  }
  function saveTransactions(list){
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }

  // small helper
  function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
  }
});
