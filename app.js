/* ========================================
   CaloriQ — Application Logic
   ======================================== */

(function () {
  'use strict';

  // ──────────── Constants ────────────
  const STORAGE_KEYS = {
    ENTRIES: 'caloriq_entries',
    SETTINGS: 'caloriq_settings',
    THEME: 'caloriq_theme',
  };

  const DEFAULT_SETTINGS = {
    calorieGoal: 2000,
    proteinGoal: 150,
    carbsGoal: 250,
    fatGoal: 65,
  };

  const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];

  // ──────────── State ────────────
  let currentDate = getTodayString();
  let settings = loadSettings();
  let editingEntryId = null;

  // ──────────── DOM References ────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dom = {
    // Date nav
    dateLabel: $('#date-label'),
    dateFull: $('#date-full'),
    btnPrevDay: $('#btn-prev-day'),
    btnNextDay: $('#btn-next-day'),

    // Summary
    caloriesRemaining: $('#calories-remaining'),
    caloriesGoal: $('#calories-goal'),
    caloriesConsumed: $('#calories-consumed'),
    ringCalories: $('#ring-calories'),

    // Macros
    proteinValue: $('#protein-value'),
    carbsValue: $('#carbs-value'),
    fatValue: $('#fat-value'),
    proteinGoal: $('#protein-goal'),
    carbsGoal: $('#carbs-goal'),
    fatGoal: $('#fat-goal'),
    barProtein: $('#bar-protein'),
    barCarbs: $('#bar-carbs'),
    barFat: $('#bar-fat'),

    // Meal entries
    breakfastEntries: $('#breakfast-entries'),
    lunchEntries: $('#lunch-entries'),
    dinnerEntries: $('#dinner-entries'),
    snacksEntries: $('#snacks-entries'),
    breakfastCalories: $('#breakfast-calories'),
    lunchCalories: $('#lunch-calories'),
    dinnerCalories: $('#dinner-calories'),
    snacksCalories: $('#snacks-calories'),

    // Dialog
    entryDialog: $('#entry-dialog'),
    entryForm: $('#entry-form'),
    dialogTitle: $('#dialog-title'),
    entryId: $('#entry-id'),
    entryName: $('#entry-name'),
    entryCalories: $('#entry-calories'),
    entryServing: $('#entry-serving'),
    entryProtein: $('#entry-protein'),
    entryCarbs: $('#entry-carbs'),
    entryFat: $('#entry-fat'),
    btnCloseDialog: $('#btn-close-dialog'),
    btnCancelEntry: $('#btn-cancel-entry'),
    btnSaveEntry: $('#btn-save-entry'),

    // Settings Dialog
    settingsDialog: $('#settings-dialog'),
    settingsForm: $('#settings-form'),
    settingCalorieGoal: $('#setting-calorie-goal'),
    settingProteinGoal: $('#setting-protein-goal'),
    settingCarbsGoal: $('#setting-carbs-goal'),
    settingFatGoal: $('#setting-fat-goal'),
    btnSettings: $('#btn-settings'),
    btnCloseSettings: $('#btn-close-settings'),
    btnCancelSettings: $('#btn-cancel-settings'),
    btnClearToday: $('#btn-clear-today'),
    btnClearAll: $('#btn-clear-all'),

    // Other
    btnToggleTheme: $('#btn-toggle-theme'),
    btnFab: $('#btn-fab'),
    weeklyChart: $('#weekly-chart'),
    toastContainer: $('#toast-container'),
  };

  // ──────────── Utilities ────────────
  function getTodayString() {
    return formatDateString(new Date());
  }

  function formatDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateDisplay(dateStr) {
    const date = parseDate(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function getDateLabel(dateStr) {
    const today = getTodayString();
    const yesterday = formatDateString(
      new Date(Date.now() - 86400000)
    );
    const tomorrow = formatDateString(
      new Date(Date.now() + 86400000)
    );

    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    if (dateStr === tomorrow) return 'Tomorrow';

    const date = parseDate(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function formatNumber(num) {
    return num.toLocaleString('en-US');
  }

  // ──────────── Storage ────────────
  function loadEntries() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  }

  function loadSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : { ...DEFAULT_SETTINGS };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(s) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(s));
  }

  function loadTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  // ──────────── Entry CRUD ────────────
  function getEntriesForDate(dateStr) {
    const all = loadEntries();
    return all[dateStr] || [];
  }

  function addEntry(dateStr, entry) {
    const all = loadEntries();
    if (!all[dateStr]) all[dateStr] = [];
    all[dateStr].push(entry);
    saveEntries(all);
  }

  function updateEntry(dateStr, entryId, updated) {
    const all = loadEntries();
    if (!all[dateStr]) return;
    const idx = all[dateStr].findIndex((e) => e.id === entryId);
    if (idx !== -1) {
      all[dateStr][idx] = { ...all[dateStr][idx], ...updated };
      saveEntries(all);
    }
  }

  function deleteEntry(dateStr, entryId) {
    const all = loadEntries();
    if (!all[dateStr]) return;
    all[dateStr] = all[dateStr].filter((e) => e.id !== entryId);
    if (all[dateStr].length === 0) delete all[dateStr];
    saveEntries(all);
  }

  function clearDateEntries(dateStr) {
    const all = loadEntries();
    delete all[dateStr];
    saveEntries(all);
  }

  function clearAllEntries() {
    localStorage.removeItem(STORAGE_KEYS.ENTRIES);
  }

  // ──────────── Rendering ────────────
  function renderAll() {
    renderDateNav();
    renderSummary();
    renderMeals();
    renderWeeklyChart();
    renderSettingsForm();
  }

  function renderDateNav() {
    dom.dateLabel.textContent = getDateLabel(currentDate);
    dom.dateFull.textContent = formatDateDisplay(currentDate);
  }

  function renderSummary() {
    const entries = getEntriesForDate(currentDate);
    const totalCals = entries.reduce((sum, e) => sum + (e.calories || 0), 0);
    const totalProtein = entries.reduce((sum, e) => sum + (e.protein || 0), 0);
    const totalCarbs = entries.reduce((sum, e) => sum + (e.carbs || 0), 0);
    const totalFat = entries.reduce((sum, e) => sum + (e.fat || 0), 0);

    const remaining = Math.max(0, settings.calorieGoal - totalCals);
    const consumed = totalCals;
    const progress = Math.min(consumed / settings.calorieGoal, 1);

    // Calorie ring
    const circumference = 326.73;
    const offset = circumference - progress * circumference;
    dom.ringCalories.style.strokeDashoffset = offset;

    // Update ring gradient color based on over/under
    const isOver = consumed > settings.calorieGoal;
    dom.ringCalories.style.stroke = isOver ? 'var(--danger)' : '';

    dom.caloriesRemaining.textContent = isOver
      ? `+${formatNumber(consumed - settings.calorieGoal)}`
      : formatNumber(remaining);
    dom.caloriesRemaining.closest('.ring-center').querySelector('.ring-label').textContent =
      isOver ? 'over' : 'remaining';

    dom.caloriesGoal.textContent = formatNumber(settings.calorieGoal);
    dom.caloriesConsumed.textContent = formatNumber(consumed);

    // Macros
    const proteinPct = settings.proteinGoal ? Math.min((totalProtein / settings.proteinGoal) * 100, 100) : 0;
    const carbsPct = settings.carbsGoal ? Math.min((totalCarbs / settings.carbsGoal) * 100, 100) : 0;
    const fatPct = settings.fatGoal ? Math.min((totalFat / settings.fatGoal) * 100, 100) : 0;

    dom.proteinValue.textContent = `${Math.round(totalProtein)}g`;
    dom.carbsValue.textContent = `${Math.round(totalCarbs)}g`;
    dom.fatValue.textContent = `${Math.round(totalFat)}g`;

    dom.proteinGoal.textContent = `/ ${settings.proteinGoal}g`;
    dom.carbsGoal.textContent = `/ ${settings.carbsGoal}g`;
    dom.fatGoal.textContent = `/ ${settings.fatGoal}g`;

    dom.barProtein.style.setProperty('--progress', `${proteinPct}%`);
    dom.barCarbs.style.setProperty('--progress', `${carbsPct}%`);
    dom.barFat.style.setProperty('--progress', `${fatPct}%`);

    dom.caloriesGoal.textContent = formatNumber(settings.calorieGoal);
  }

  function renderMeals() {
    const entries = getEntriesForDate(currentDate);

    MEALS.forEach((meal) => {
      const container = dom[`${meal}Entries`];
      const calLabel = dom[`${meal}Calories`];
      const mealEntries = entries.filter((e) => e.meal === meal);
      const totalCals = mealEntries.reduce((sum, e) => sum + (e.calories || 0), 0);

      calLabel.textContent = `${formatNumber(totalCals)} kcal`;

      if (mealEntries.length === 0) {
        container.innerHTML = `<div class="empty-state">No entries yet — tap + to add</div>`;
        return;
      }

      container.innerHTML = mealEntries
        .map(
          (entry) => `
        <div class="entry-item" data-id="${entry.id}">
          <div class="entry-info">
            <div class="entry-name">${escapeHtml(entry.name)}</div>
            <div class="entry-meta">${buildMeta(entry)}</div>
          </div>
          <div class="entry-cals">${formatNumber(entry.calories)} kcal</div>
          <div class="entry-actions">
            <button class="btn-entry-action btn-entry-action--edit" data-id="${entry.id}" data-meal="${meal}" aria-label="Edit ${escapeHtml(entry.name)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-entry-action btn-entry-action--delete" data-id="${entry.id}" data-meal="${meal}" aria-label="Delete ${escapeHtml(entry.name)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>`
        )
        .join('');
    });
  }

  function buildMeta(entry) {
    const parts = [];
    if (entry.serving) parts.push(escapeHtml(entry.serving));
    const macros = [];
    if (entry.protein) macros.push(`P: ${entry.protein}g`);
    if (entry.carbs) macros.push(`C: ${entry.carbs}g`);
    if (entry.fat) macros.push(`F: ${entry.fat}g`);
    if (macros.length) parts.push(macros.join(' · '));
    return parts.join(' — ');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderWeeklyChart() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0=Sun
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let maxCal = settings.calorieGoal;

    // Pre-calculate each day's total
    const weekData = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dateStr = formatDateString(d);
      const entries = getEntriesForDate(dateStr);
      const total = entries.reduce((sum, e) => sum + (e.calories || 0), 0);
      weekData.push({ dateStr, total, dayName: dayNames[i], isToday: dateStr === getTodayString() });
      if (total > maxCal) maxCal = total;
    }

    dom.weeklyChart.innerHTML = weekData
      .map((day) => {
        const pct = maxCal > 0 ? (day.total / maxCal) * 100 : 0;
        const isOver = day.total > settings.calorieGoal;
        const fillClass = isOver ? 'chart-bar-fill--over' : 'chart-bar-fill--under';
        const todayClass = day.isToday ? 'chart-bar-fill--today' : '';
        const labelClass = day.isToday ? 'chart-day-label--today' : '';

        return `
        <div class="chart-day">
          <div class="chart-cal-label">${day.total > 0 ? formatNumber(day.total) : '—'}</div>
          <div class="chart-bar-container">
            <div class="chart-bar-fill ${fillClass} ${todayClass}" style="height: ${Math.max(pct, 3)}%"></div>
          </div>
          <span class="chart-day-label ${labelClass}">${day.dayName}</span>
        </div>`;
      })
      .join('');
  }

  function renderSettingsForm() {
    dom.settingCalorieGoal.value = settings.calorieGoal;
    dom.settingProteinGoal.value = settings.proteinGoal;
    dom.settingCarbsGoal.value = settings.carbsGoal;
    dom.settingFatGoal.value = settings.fatGoal;
  }

  // ──────────── Ring Gradient ────────────
  function injectRingGradient() {
    const svg = document.querySelector('.summary-ring');
    if (!svg) return;

    const defs = svg.querySelector('defs') || document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF6B35"/>
        <stop offset="50%" stop-color="#F7C948"/>
        <stop offset="100%" stop-color="#FF4E50"/>
      </linearGradient>`;
    if (!svg.querySelector('defs')) svg.prepend(defs);
  }

  // ──────────── Dialog ────────────
  function openEntryDialog(meal, entryData) {
    editingEntryId = entryData ? entryData.id : null;
    dom.dialogTitle.textContent = entryData ? 'Edit Food' : 'Add Food';
    dom.btnSaveEntry.textContent = entryData ? 'Save Changes' : 'Add Food';

    dom.entryForm.reset();

    if (entryData) {
      dom.entryName.value = entryData.name || '';
      dom.entryCalories.value = entryData.calories || '';
      dom.entryServing.value = entryData.serving || '';
      dom.entryProtein.value = entryData.protein || '';
      dom.entryCarbs.value = entryData.carbs || '';
      dom.entryFat.value = entryData.fat || '';
    }

    // Set meal radio
    const mealRadio = document.querySelector(`input[name="entry-meal"][value="${meal || 'breakfast'}"]`);
    if (mealRadio) mealRadio.checked = true;

    dom.entryDialog.showModal();
    setTimeout(() => dom.entryName.focus(), 100);
  }

  function closeEntryDialog() {
    dom.entryDialog.close();
    editingEntryId = null;
  }

  function openSettingsDialog() {
    renderSettingsForm();
    dom.settingsDialog.showModal();
  }

  function closeSettingsDialog() {
    dom.settingsDialog.close();
  }

  // ──────────── Toast ────────────
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ──────────── Theme ────────────
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // ──────────── Date Navigation ────────────
  function changeDate(offset) {
    const date = parseDate(currentDate);
    date.setDate(date.getDate() + offset);
    currentDate = formatDateString(date);
    renderAll();
  }

  // ──────────── Event Listeners ────────────
  function bindEvents() {
    // Date navigation
    dom.btnPrevDay.addEventListener('click', () => changeDate(-1));
    dom.btnNextDay.addEventListener('click', () => changeDate(1));

    // Theme toggle
    dom.btnToggleTheme.addEventListener('click', toggleTheme);

    // FAB & meal add buttons
    dom.btnFab.addEventListener('click', () => openEntryDialog('breakfast'));

    document.querySelectorAll('.btn-add-entry').forEach((btn) => {
      btn.addEventListener('click', () => {
        openEntryDialog(btn.dataset.meal);
      });
    });

    // Entry dialog
    dom.btnCloseDialog.addEventListener('click', closeEntryDialog);
    dom.btnCancelEntry.addEventListener('click', closeEntryDialog);

    dom.entryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = dom.entryName.value.trim();
      const calories = parseFloat(dom.entryCalories.value) || 0;

      if (!name) {
        dom.entryName.focus();
        return;
      }
      if (calories <= 0) {
        dom.entryCalories.focus();
        return;
      }

      const meal = document.querySelector('input[name="entry-meal"]:checked').value;
      const entryData = {
        id: editingEntryId || generateId(),
        name,
        calories,
        serving: dom.entryServing.value.trim(),
        protein: parseFloat(dom.entryProtein.value) || 0,
        carbs: parseFloat(dom.entryCarbs.value) || 0,
        fat: parseFloat(dom.entryFat.value) || 0,
        meal,
      };

      if (editingEntryId) {
        updateEntry(currentDate, editingEntryId, entryData);
        showToast('Entry updated!');
      } else {
        addEntry(currentDate, entryData);
        showToast(`Added "${name}" to ${meal}`);
      }

      closeEntryDialog();
      renderAll();
    });

    // Light dismiss fallback for entry dialog
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dom.entryDialog.addEventListener('click', (event) => {
        if (event.target !== dom.entryDialog) return;
        const rect = dom.entryDialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isDialogContent) closeEntryDialog();
      });

      dom.settingsDialog.addEventListener('click', (event) => {
        if (event.target !== dom.settingsDialog) return;
        const rect = dom.settingsDialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isDialogContent) closeSettingsDialog();
      });
    }

    // Meal entries: edit & delete (event delegation)
    document.querySelector('.meals-section').addEventListener('click', (e) => {
      const editBtn = e.target.closest('.btn-entry-action--edit');
      const deleteBtn = e.target.closest('.btn-entry-action--delete');

      if (editBtn) {
        const id = editBtn.dataset.id;
        const entries = getEntriesForDate(currentDate);
        const entry = entries.find((en) => en.id === id);
        if (entry) openEntryDialog(entry.meal, entry);
      }

      if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        deleteEntry(currentDate, id);
        showToast('Entry deleted', 'info');
        renderAll();
      }
    });

    // Settings
    dom.btnSettings.addEventListener('click', openSettingsDialog);
    dom.btnCloseSettings.addEventListener('click', closeSettingsDialog);
    dom.btnCancelSettings.addEventListener('click', closeSettingsDialog);

    dom.settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      settings.calorieGoal = parseInt(dom.settingCalorieGoal.value) || DEFAULT_SETTINGS.calorieGoal;
      settings.proteinGoal = parseInt(dom.settingProteinGoal.value) || DEFAULT_SETTINGS.proteinGoal;
      settings.carbsGoal = parseInt(dom.settingCarbsGoal.value) || DEFAULT_SETTINGS.carbsGoal;
      settings.fatGoal = parseInt(dom.settingFatGoal.value) || DEFAULT_SETTINGS.fatGoal;
      saveSettings(settings);
      closeSettingsDialog();
      showToast('Settings saved!');
      renderAll();
    });

    dom.btnClearToday.addEventListener('click', () => {
      if (confirm('Clear all entries for today?')) {
        clearDateEntries(currentDate);
        showToast("Today's entries cleared", 'info');
        renderAll();
      }
    });

    dom.btnClearAll.addEventListener('click', () => {
      if (confirm('Delete ALL calorie data? This cannot be undone.')) {
        clearAllEntries();
        showToast('All data cleared', 'info');
        renderAll();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Escape is handled natively by dialog
      if (e.key === 'ArrowLeft' && !dom.entryDialog.open && !dom.settingsDialog.open) {
        changeDate(-1);
      }
      if (e.key === 'ArrowRight' && !dom.entryDialog.open && !dom.settingsDialog.open) {
        changeDate(1);
      }
    });
  }

  // ──────────── Init ────────────
  function init() {
    applyTheme(loadTheme());
    injectRingGradient();
    bindEvents();
    renderAll();
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
