const state = { metrics: null, offers: [], interviews: [], filteredOffers: [], page: 1, pageSize: 8, sortKey: 'offer_date', sortDir: 'desc' };

function buildBadgeClass(value, type = 'status') {
  const classes = {
    pending: 'pending',
    signed: 'signed',
    accepted: 'accepted',
    rejected: 'rejected',
    verified: 'verified',
    tampered: 'tampered',
    scheduled: 'scheduled'
  };
  return classes[value] || (type === 'verification' ? 'tampered' : 'pending');
}

async function api(path, options = {}) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function setLoading(loading) {
  document.getElementById('loadingOverlay').style.display = loading ? 'flex' : 'none';
}

function updateClock() {
  const clock = document.getElementById('liveClock');
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function renderExecutiveSummary(metrics) {
  const summary = metrics.executiveSummary || {};
  const cards = [
    `• ${summary.trackedOffers ?? 0} offers tracked`,
    `• ${summary.acceptanceRate ?? 0}% acceptance rate`,
    `• ${summary.verificationSuccess ?? 0}% verification success`,
    `• ${summary.scheduledInterviews ?? 0} interviews scheduled`,
    `• ${summary.tamperedOffers ?? 0} tampered offer${summary.tamperedOffers === 1 ? '' : 's'} require${summary.tamperedOffers === 1 ? 's' : ''} review`
  ];
  document.getElementById('executiveSummary').innerHTML = cards.map((item) => `<div class="summary-item">${item}</div>`).join('');
}

function renderKpis(metrics) {
  const cards = [
    { icon: '📦', label: 'Total Offers', value: metrics.totalOffers, subtitle: 'Offers generated', formula: 'Count of all offers', source: 'offers', trend: '+3 this week', tooltip: 'Total number of offers created in the current database.' },
    { icon: '✅', label: 'Accepted Offers', value: metrics.accepted, subtitle: 'Offers accepted', formula: 'Count where status = accepted', source: 'offers.status', trend: '+2 vs target', tooltip: 'Number of offers that have been accepted by candidates.' },
    { icon: '⏳', label: 'Pending Offers', value: metrics.pending, subtitle: 'Awaiting next action', formula: 'Count where status = pending', source: 'offers.status', trend: 'Needs follow-up', tooltip: 'Offers still pending review or response.' },
    { icon: '❌', label: 'Rejected Offers', value: metrics.rejected, subtitle: 'Declined offers', formula: 'Count where status = rejected', source: 'offers.status', trend: 'Stable', tooltip: 'Offers rejected by the candidate or internal team.' },
    { icon: '📈', label: 'Acceptance Rate', value: `${metrics.acceptanceRate}%`, subtitle: 'Acceptance efficiency', formula: 'Accepted / Total ×100', source: 'offers.status', trend: `${metrics.acceptanceRate >= 50 ? 'Healthy' : 'Below target'}`, tooltip: 'Percentage of offers accepted against total offers.' },
    { icon: '🗓️', label: 'Scheduled Interviews', value: metrics.scheduledInterviews, subtitle: 'Upcoming interviews', formula: 'Count where status = scheduled', source: 'interviews.status', trend: 'Ready', tooltip: 'Interviews currently scheduled in the pipeline.' },
    { icon: '🔐', label: 'Verified Offers', value: metrics.verified, subtitle: 'Verified hashes', formula: 'Count where verified = 1', source: 'offers.verified', trend: 'Strong', tooltip: 'Offers whose stored hash matches the current record.' },
    { icon: '⚠️', label: 'Tampered Offers', value: metrics.tampered, subtitle: 'Integrity issues', formula: 'Count where verified = 0', source: 'offers.verified', trend: 'Monitor', tooltip: 'Offers with tampered or mismatched verification data.' },
    { icon: '⏱️', label: 'Average Acceptance Time', value: `${metrics.averageAcceptanceTime}d`, subtitle: 'Days to accept', formula: 'Average acceptance date - offer date', source: 'offers.offer_date / accepted_date', trend: 'Improving', tooltip: 'Average number of days between offer creation and acceptance.' },
    { icon: '🎯', label: 'Interview Completion Rate', value: `${metrics.interviewCompletionRate}%`, subtitle: 'Completed interviews', formula: 'Completed / Total interviews ×100', source: 'interviews.status', trend: 'Stable', tooltip: 'Interview completion ratio across all recorded interviews.' },
    { icon: '🛡️', label: 'Verification Success Rate', value: `${metrics.verificationRate}%`, subtitle: 'Integrity coverage', formula: 'Verified / Total offers ×100', source: 'offers.verified', trend: `${metrics.verificationRate >= 95 ? 'Excellent' : 'Watch'}`, tooltip: 'Percentage of offers that pass verification.' }
  ];

  document.getElementById('kpiGrid').innerHTML = cards.map((card) => `
    <article class="kpi-card" title="${card.tooltip}\n\nSource: ${card.source}\n\nFormula: ${card.formula}">
      <div class="kpi-icon">${card.icon}</div>
      <div class="kpi-value">${card.value}</div>
      <div class="kpi-title">${card.label}</div>
      <div class="kpi-subtitle">${card.subtitle}</div>
      <div class="kpi-trend">${card.trend}</div>
    </article>`).join('');
}

function renderFunnelChart(data) {
  const ctx = document.getElementById('funnelChart');
  const labels = ['Generated', 'Viewed', 'Signed', 'Accepted'];
  const values = [data.generated, data.viewed, data.signed, data.accepted];
  const percentages = values.map((value, index) => (index === 0 ? 100 : Math.round((value / data.generated) * 100)));
  const dropOff = values.map((value, index) => (index === 0 ? 0 : Math.round(((values[index - 1] - value) / values[index - 1]) * 100)));

  if (window.funnelChartInstance) window.funnelChartInstance.destroy();
  window.funnelChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Conversion',
        data: percentages,
        backgroundColor: ['#4f8cff', '#2dd4bf', '#fbbf24', '#f87171']
      }]
    },
    options: {
      responsive: true,
      animation: { duration: 1200, easing: 'easeOutBounce' },
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.raw}% conversion` } } },
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });

  document.getElementById('funnelSummary').innerHTML = labels.map((label, index) => `
    <div class="summary-item">
      <strong>${label}</strong>
      <span>${values[index]} • ${percentages[index]}%</span>
      <small>${index === 0 ? 'Baseline' : `Drop-off ${dropOff[index]}%`}</small>
    </div>`).join('');
}

function renderVerificationTrendChart(metrics) {
  const ctx = document.getElementById('verificationTrendChart');
  const trend = metrics.verificationTrend || [];
  if (!trend.length) {
    ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
    return;
  }
  if (window.verificationTrendChartInstance) window.verificationTrendChartInstance.destroy();
  window.verificationTrendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: trend.map((item) => item.date),
      datasets: [
        { label: 'Verified Offers', data: trend.map((item) => item.verified), borderColor: '#2dd4bf', backgroundColor: 'rgba(45,212,191,0.2)', tension: 0.3 },
        { label: 'Tampered Offers', data: trend.map((item) => item.tampered), borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.2)', tension: 0.3 }
      ]
    },
    options: { responsive: true, animation: { duration: 900 } }
  });
}

function renderInterviewChart(data) {
  const ctx = document.getElementById('interviewChart');
  const counts = [data.scheduled || 0, data.pending || 0, data.completed || 0, data.cancelled || 0];
  if (window.interviewChartInstance) window.interviewChartInstance.destroy();
  window.interviewChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Scheduled', 'Pending', 'Completed', 'Cancelled'],
      datasets: [{ data: counts, backgroundColor: ['#4f8cff', '#fbbf24', '#2dd4bf', '#f87171'] }]
    },
    options: { responsive: true, animation: { duration: 1200 } }
  });

  const barCtx = document.getElementById('interviewBarChart');
  if (window.interviewBarChartInstance) window.interviewBarChartInstance.destroy();
  window.interviewBarChartInstance = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Scheduled', 'Pending', 'Completed', 'Cancelled'],
      datasets: [{ label: 'Interviews', data: counts, backgroundColor: ['#4f8cff', '#fbbf24', '#2dd4bf', '#f87171'] }]
    },
    options: { responsive: true, animation: { duration: 800 } }
  });

  const upcoming = state.interviews.filter((item) => item.status === 'scheduled' || item.status === 'pending').slice(0, 5);
  document.getElementById('interviewTimeline').innerHTML = upcoming.length ? upcoming.map((item) => `
    <div class="timeline-item">
      <strong>${escapeHtml(item.candidate_name)}</strong>
      <span>${escapeHtml(item.company)} • ${escapeHtml(item.mode)} • ${formatDate(item.interview_date)}</span>
    </div>`).join('') : '<div class="empty-state">No upcoming interviews</div>';
}

function renderAgingPanel(metrics) {
  const aging = metrics.pendingOfferAging || [];
  document.getElementById('agingPanel').innerHTML = aging.length ? aging.slice(0, 5).map((item) => {
    const riskClass = item.risk === 'High Risk' ? 'warning' : item.risk === 'Medium Risk' ? 'info' : 'success';
    return `
      <div class="timeline-item ${riskClass}">
        <strong>${escapeHtml(item.candidate)}</strong>
        <span>${item.daysPending} Days • ${escapeHtml(item.risk)}</span>
      </div>`;
  }).join('') : '<div class="empty-state">No pending offers available.</div>';
}

function renderInsights(metrics, funnel) {
  const items = [];
  if (metrics.acceptanceRate >= 50) items.push({ type: 'success', text: `Acceptance rate is healthy at ${metrics.acceptanceRate}%` });
  else items.push({ type: 'warning', text: 'Acceptance rate is below target.' });
  if (metrics.tampered > 0) items.push({ type: 'warning', text: `${metrics.tampered} offer(s) failed verification.` });
  else items.push({ type: 'success', text: 'Verification success above 95%.' });
  if (metrics.pending > 0) items.push({ type: 'warning', text: `${metrics.pending} offers remain pending.` });
  if (funnel.generated - funnel.accepted > 0) items.push({ type: 'warning', text: `${funnel.generated - funnel.accepted} offers have not been accepted.` });
  if (metrics.averageAcceptanceTime > 0) items.push({ type: 'info', text: `Average acceptance time is ${metrics.averageAcceptanceTime} days.` });
  document.getElementById('insightsList').innerHTML = items.map((item) => `<div class="insight-item ${item.type}">${item.text}</div>`).join('');
}

function renderHealth(metrics) {
  const snapshot = metrics.healthSnapshot || {};
  const records = metrics.totalOffers + state.interviews.length;
  const fresh = records > 0;
  const healthItems = [
    { label: 'Database', value: snapshot.database || 'connected', tone: 'success' },
    { label: 'SQLite Size', value: `${snapshot.sqliteSize ? `${snapshot.sqliteSize} bytes` : '0 bytes'}`, tone: 'info' },
    { label: 'Last Refresh', value: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), tone: 'success' },
    { label: 'API Status', value: snapshot.apiStatus || 'healthy', tone: 'success' },
    { label: 'Server Time', value: snapshot.serverTime ? new Date(snapshot.serverTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '—', tone: 'info' },
    { label: 'Total Events', value: records, tone: 'info' },
    { label: 'Health Score', value: `${snapshot.healthScore ?? 97}%`, tone: fresh ? 'success' : 'warning' }
  ];
  document.getElementById('healthPanel').innerHTML = healthItems.map((item) => `<div class="health-item ${item.tone}"><span>${item.label}</span><strong>${item.value}</strong></div>`).join('');
}

function renderDictionary() {
  const items = [
    { name: 'Acceptance Rate', definition: 'Percentage of accepted offers.', source: 'offers', query: "SELECT COUNT(*) FROM offers WHERE status='accepted'", formula: 'accepted / total offers × 100', decision: 'Hiring efficiency' },
    { name: 'Verification Success Rate', definition: 'Percentage of offers passing verification.', source: 'offers', query: "SELECT COUNT(*) FROM offers WHERE verified=1", formula: 'verified / total offers × 100', decision: 'Integrity assurance' },
    { name: 'Interview Completion Rate', definition: 'Percentage of interviews completed.', source: 'interviews', query: "SELECT COUNT(*) FROM interviews WHERE status='completed'", formula: 'completed / total interviews × 100', decision: 'Scheduling quality' }
  ];
  document.getElementById('dictionaryPanel').innerHTML = items.map((item) => `
    <div class="dictionary-item">
      <strong>${item.name}</strong>
      <p>${item.definition}</p>
      <small>Source: ${item.source}</small>
      <small>Query: ${item.query}</small>
      <small>Formula: ${item.formula}</small>
      <small>Decision: ${item.decision}</small>
    </div>`).join('');
}

function getInterviewForOffer(offer) {
  return state.interviews.find((interview) => interview.candidate_name === offer.candidate_name && interview.company === offer.company) || null;
}

function getFilteredOffers() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  return state.offers.filter((offer) => {
    const interview = getInterviewForOffer(offer);
    const haystack = `${offer.candidate_name} ${offer.company} ${offer.status} ${offer.offer_date} ${interview?.mode || ''} ${interview?.interview_date || ''}`.toLowerCase();
    const matchesQuery = haystack.includes(query);
    const statusFilter = document.getElementById('filterStatus').value;
    const companyFilter = document.getElementById('filterCompany').value;
    const modeFilter = document.getElementById('filterMode').value;
    const verificationFilter = document.getElementById('filterVerification').value;
    const startFilter = document.getElementById('filterStartDate').value;
    const endFilter = document.getElementById('filterEndDate').value;
    const acceptanceFilter = document.getElementById('filterAcceptance').value;

    const matchesStatus = !statusFilter || offer.status === statusFilter;
    const matchesCompany = !companyFilter || offer.company === companyFilter;
    const matchesMode = !modeFilter || (interview && interview.mode === modeFilter);
    const matchesVerification = !verificationFilter || (verificationFilter === 'verified' ? offer.verified : !offer.verified);
    const matchesStart = !startFilter || offer.offer_date >= startFilter;
    const matchesEnd = !endFilter || offer.offer_date <= endFilter;
    const matchesAcceptance = !acceptanceFilter || (acceptanceFilter === 'accepted' ? offer.status === 'accepted' : offer.status !== 'accepted');

    return matchesQuery && matchesStatus && matchesCompany && matchesMode && matchesVerification && matchesStart && matchesEnd && matchesAcceptance;
  });
}

function renderEmptyState() {
  if (!state.offers.length) {
    document.getElementById('offersTableBody').innerHTML = '<tr><td colspan="10"><div class="empty-state">No offers available.</div></td></tr>';
    document.getElementById('paginationControls').innerHTML = '<span>Showing 0-0 of 0 records</span>';
    return true;
  }
  return false;
}

function renderTable() {
  if (renderEmptyState()) return;
  const filtered = getFilteredOffers();
  state.filteredOffers = filtered;
  const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * state.pageSize;
  const pageRows = filtered.slice(start, start + state.pageSize);

  document.getElementById('offersTableBody').innerHTML = pageRows.map((offer) => {
    const interview = getInterviewForOffer(offer);
    const rowClass = [offer.status === 'accepted' ? 'accepted-row' : '', offer.verified === 0 ? 'tampered-row' : '', interview && new Date(interview.interview_date) >= new Date() ? 'upcoming-row' : ''].filter(Boolean).join(' ');
    return `
      <tr class="${rowClass}">
        <td>${escapeHtml(offer.candidate_name)}</td>
        <td>${escapeHtml(offer.company)}</td>
        <td><span class="badge ${buildBadgeClass(offer.status)}">${escapeHtml(offer.status)}</span></td>
        <td>${formatDate(offer.offer_date)}</td>
        <td>${formatDate(interview?.interview_date || '')}</td>
        <td>${escapeHtml(interview?.mode || '')}</td>
        <td><span class="badge ${buildBadgeClass(offer.verified ? 'verified' : 'tampered', 'verification')}">${offer.verified ? 'Verified' : 'Tampered'}</span></td>
        <td>${formatDate(offer.accepted_date || '')}</td>
        <td>${escapeHtml(offer.hash.slice(0, 12))}</td>
        <td>
          <div class="actions">
            <button title="Verify offer" data-action="verify" data-id="${offer.id}">✓</button>
            <button title="Accept offer" data-action="accept" data-id="${offer.id}">✔</button>
            <button title="Reject offer" data-action="reject" data-id="${offer.id}">✖</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  const startRecord = filtered.length ? (state.page - 1) * state.pageSize + 1 : 0;
  const endRecord = filtered.length ? Math.min(state.page * state.pageSize, filtered.length) : 0;
  document.getElementById('paginationControls').innerHTML = `
    <button data-page="prev" class="ghost-btn">Prev</button>
    <span>Showing ${startRecord}-${endRecord} of ${filtered.length} records</span>
    <button data-page="next" class="ghost-btn">Next</button>`;
}

async function refreshDashboard() {
  try {
    setLoading(true);
    const [metrics, funnel, offers, interviews] = await Promise.all([
      api('/api/analytics/dashboard'),
      api('/api/analytics/funnel'),
      api('/api/offers'),
      api('/api/interviews')
    ]);
    state.metrics = metrics;
    state.offers = offers;
    state.interviews = interviews;
    renderExecutiveSummary(metrics);
    renderKpis(metrics);
    renderFunnelChart(funnel);
    renderVerificationTrendChart(metrics);
    renderInterviewChart({
      scheduled: interviews.filter((item) => item.status === 'scheduled').length,
      pending: interviews.filter((item) => item.status === 'pending').length,
      completed: interviews.filter((item) => item.status === 'completed').length,
      cancelled: interviews.filter((item) => item.status === 'cancelled').length
    });
    renderAgingPanel(metrics);
    renderInsights(metrics, funnel);
    renderHealth(metrics);
    renderDictionary();
    populateFilters();
    renderTable();
    document.getElementById('lastUpdated').textContent = new Date().toLocaleString();
    document.getElementById('generatedDate').textContent = new Date().toLocaleDateString();
    document.getElementById('generatedTime').textContent = new Date().toLocaleTimeString();
    document.getElementById('statusBanner').hidden = true;
    showToast('Dashboard refreshed', 'success');
  } catch (error) {
    document.getElementById('statusBanner').hidden = false;
    document.getElementById('statusBanner').textContent = error.message;
    showToast(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

function populateFilters() {
  const companyValues = [...new Set(state.offers.map((offer) => offer.company))];
  const modeValues = [...new Set(state.interviews.map((interview) => interview.mode))];
  const statusValues = ['pending', 'signed', 'accepted', 'rejected'];
  const buildSelect = (id, values) => {
    const select = document.getElementById(id);
    const current = select.value;
    select.innerHTML = `<option value="">${id === 'filterStatus' ? 'Status' : id === 'filterCompany' ? 'Company' : id === 'filterMode' ? 'Interview Mode' : id === 'filterVerification' ? 'Verification' : id === 'filterAcceptance' ? 'Acceptance Status' : ''}</option>`;
    values.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
    select.value = current;
  };

  buildSelect('filterStatus', statusValues);
  buildSelect('filterCompany', companyValues);
  buildSelect('filterMode', modeValues);
  buildSelect('filterVerification', ['verified', 'tampered']);
  buildSelect('filterAcceptance', ['accepted', 'not-accepted']);
}

function confirmAction(message, onConfirm) {
  if (window.confirm(message)) {
    onConfirm();
  }
}

async function createOffer(event) {
  event.preventDefault();
  const payload = {
    candidate_name: document.getElementById('offerCandidateInput').value,
    company: document.getElementById('offerCompanyInput').value,
    offer_date: document.getElementById('offerDateInput').value,
    status: document.getElementById('offerStatusInput').value
  };
  if (!payload.candidate_name || !payload.company || !payload.offer_date) {
    showToast('Please fill in the candidate, company, and offer date', 'error');
    return;
  }
  if (state.offers.some((offer) => offer.candidate_name.toLowerCase() === payload.candidate_name.toLowerCase() && offer.company.toLowerCase() === payload.company.toLowerCase())) {
    showToast('Duplicate offer detected', 'error');
    return;
  }
  await api('/api/offers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  showToast('Offer created', 'success');
  document.getElementById('offerForm').reset();
  refreshDashboard();
}

async function createInterview(event) {
  event.preventDefault();
  const payload = {
    candidate_name: document.getElementById('interviewCandidateInput').value,
    company: document.getElementById('interviewCompanyInput').value,
    interview_date: document.getElementById('interviewDateInput').value,
    mode: document.getElementById('interviewModeInput').value,
    status: document.getElementById('interviewStatusInput').value
  };
  if (!payload.candidate_name || !payload.company || !payload.interview_date) {
    showToast('Please fill in the interview candidate, company, and date', 'error');
    return;
  }
  await api('/api/interviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  showToast('Interview scheduled', 'success');
  document.getElementById('interviewForm').reset();
  refreshDashboard();
}

async function verifyOffer(id) {
  const result = await api(`/api/offers/verify/${id}`);
  const modal = document.getElementById('verificationModal');
  const content = document.getElementById('verificationContent');
  content.innerHTML = `
    <div class="verification-row"><strong>Candidate</strong><span>${escapeHtml(result.candidate_name)}</span></div>
    <div class="verification-row"><strong>Company</strong><span>${escapeHtml(result.company)}</span></div>
    <div class="verification-row"><strong>Offer Date</strong><span>${formatDate(result.offer_date)}</span></div>
    <div class="verification-row"><strong>Stored SHA256 Hash</strong><span>${escapeHtml(result.hash)}</span></div>
    <div class="verification-row"><strong>Current SHA256 Hash</strong><span>${escapeHtml(result.hash)}</span></div>
    <div class="verification-row"><strong>Verification Status</strong><span class="badge ${result.verified ? 'verified' : 'tampered'}">${result.verified ? 'Verified' : 'Tampered'}</span></div>
    <div class="verification-row"><strong>Verified Time</strong><span>${new Date().toLocaleString()}</span></div>
    <div class="verification-row"><strong>Tamper Detection</strong><span>${result.tampered ? 'Difference detected' : 'No difference detected'}</span></div>`;
  modal.classList.remove('hidden');
  showToast(result.verified ? 'Verification passed' : 'Verification failed', result.verified ? 'success' : 'error');
}

async function handleOfferAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  try {
    if (action === 'verify') {
      await verifyOffer(id);
      return;
    }
    if (action === 'accept') {
      await api(`/api/offers/${id}/accept`, { method: 'PUT' });
      showToast('Offer accepted', 'success');
    }
    if (action === 'reject') {
      confirmAction('Are you sure you want to reject this offer?', async () => {
        await api(`/api/offers/${id}/reject`, { method: 'PUT' });
        showToast('Offer rejected', 'success');
        await refreshDashboard();
      });
      return;
    }
    await refreshDashboard();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function bindEvents() {
  document.getElementById('refreshBtn').addEventListener('click', refreshDashboard);
  document.getElementById('logsBtn').addEventListener('click', () => {
    window.location.href = '/logs';
  });
  document.getElementById('exportBtn').addEventListener('click', () => {
    window.location.href = '/api/export/csv';
    showToast('CSV exported', 'success');
  });
  document.getElementById('printBtn').addEventListener('click', () => {
    showToast('Print generated', 'success');
    window.print();
  });
  document.getElementById('offerForm').addEventListener('submit', createOffer);
  document.getElementById('interviewForm').addEventListener('submit', createInterview);
  document.getElementById('searchInput').addEventListener('input', renderTable);
  document.getElementById('offersTableBody').addEventListener('click', handleOfferAction);
  document.getElementById('verifyOfferBtn').addEventListener('click', async () => {
    const selectedOffer = state.filteredOffers[0];
    if (selectedOffer) await verifyOffer(selectedOffer.id);
  });
  document.getElementById('dictionaryToggle').addEventListener('click', () => {
    const panel = document.getElementById('dictionaryPanel');
    panel.classList.toggle('hidden');
  });
  document.getElementById('clearFiltersBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterCompany').value = '';
    document.getElementById('filterMode').value = '';
    document.getElementById('filterVerification').value = '';
    document.getElementById('filterStartDate').value = '';
    document.getElementById('filterEndDate').value = '';
    document.getElementById('filterAcceptance').value = '';
    renderTable();
  });
  document.getElementById('paginationControls').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page]');
    if (!button) return;
    if (button.dataset.page === 'next' && state.page < Math.ceil(state.filteredOffers.length / state.pageSize)) state.page += 1;
    if (button.dataset.page === 'prev' && state.page > 1) state.page -= 1;
    renderTable();
  });
  ['filterStatus', 'filterCompany', 'filterMode', 'filterVerification', 'filterStartDate', 'filterEndDate', 'filterAcceptance'].forEach((id) => {
    document.getElementById(id).addEventListener('change', renderTable);
    document.getElementById(id).addEventListener('input', renderTable);
  });
  document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('verificationModal').classList.add('hidden'));
  document.getElementById('verificationModal').addEventListener('click', (event) => {
    if (event.target.id === 'verificationModal') document.getElementById('verificationModal').classList.add('hidden');
  });
}

window.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.key.toLowerCase() === 'r') {
    event.preventDefault();
    refreshDashboard();
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'p') {
    event.preventDefault();
    window.print();
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'e') {
    event.preventDefault();
    window.location.href = '/api/export/csv';
  }
  if (event.key === 'Escape') {
    document.getElementById('verificationModal').classList.add('hidden');
  }
});

window.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 1000);
  bindEvents();
  refreshDashboard();
});
