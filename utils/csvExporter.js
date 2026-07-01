const { createObjectCsvWriter } = require('csv-writer');
const path = require('path');

async function exportDashboardCsv({ offers, interviews, metrics, funnel, timestamp }) {
  const filePath = path.join(__dirname, '..', 'public', 'dashboard-export.csv');
  const rows = [];

  offers.forEach((offer) => {
    rows.push({
      category: 'offers',
      candidate: offer.candidate_name,
      company: offer.company,
      status: offer.status,
      value: offer.accepted_date || '',
      verification: offer.verified ? 'Verified' : 'Tampered',
      timestamp
    });
  });

  interviews.forEach((interview) => {
    rows.push({
      category: 'interviews',
      candidate: interview.candidate_name,
      company: interview.company,
      status: interview.status,
      value: interview.interview_date,
      verification: '',
      timestamp
    });
  });

  rows.push({ category: 'dashboard_kpis', candidate: 'Total Offers', company: '', status: '', value: metrics.totalOffers, verification: '', timestamp });
  rows.push({ category: 'dashboard_kpis', candidate: 'Accepted Offers', company: '', status: '', value: metrics.accepted, verification: '', timestamp });
  rows.push({ category: 'dashboard_kpis', candidate: 'Acceptance Rate', company: '', status: '', value: `${metrics.acceptanceRate}%`, verification: '', timestamp });
  rows.push({ category: 'dashboard_kpis', candidate: 'Verification Rate', company: '', status: '', value: `${metrics.verificationRate}%`, verification: '', timestamp });
  rows.push({ category: 'dashboard_kpis', candidate: 'Average Acceptance Time', company: '', status: '', value: `${metrics.averageAcceptanceTime} days`, verification: '', timestamp });
  rows.push({ category: 'analytics', candidate: 'Generated', company: '', status: '', value: funnel.generated, verification: '', timestamp });
  rows.push({ category: 'analytics', candidate: 'Viewed', company: '', status: '', value: funnel.viewed, verification: '', timestamp });
  rows.push({ category: 'analytics', candidate: 'Signed', company: '', status: '', value: funnel.signed, verification: '', timestamp });
  rows.push({ category: 'analytics', candidate: 'Accepted', company: '', status: '', value: funnel.accepted, verification: '', timestamp });

  const writer = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'category', title: 'Category' },
      { id: 'candidate', title: 'Candidate' },
      { id: 'company', title: 'Company' },
      { id: 'status', title: 'Status' },
      { id: 'value', title: 'Value' },
      { id: 'verification', title: 'Verification' },
      { id: 'timestamp', title: 'Timestamp' }
    ]
  });

  await writer.writeRecords(rows);
  return filePath;
}

module.exports = { exportDashboardCsv };
