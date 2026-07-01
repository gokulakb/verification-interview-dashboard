const fs = require('fs');
const path = require('path');
const db = require('../database/database');

function getDashboardMetrics() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM offers ORDER BY offer_date DESC', (error, offers) => {
      if (error) return reject(error);
      db.all('SELECT * FROM interviews ORDER BY interview_date DESC', (error, interviews) => {
        if (error) return reject(error);

        const totalOffers = offers.length;
        const accepted = offers.filter((offer) => offer.status === 'accepted').length;
        const pending = offers.filter((offer) => offer.status === 'pending').length;
        const rejected = offers.filter((offer) => offer.status === 'rejected').length;
        const verified = offers.filter((offer) => offer.verified === 1).length;
        const tampered = offers.filter((offer) => offer.verified === 0).length;
        const scheduledInterviews = interviews.filter((interview) => interview.status === 'scheduled').length;
        const pendingInterviews = interviews.filter((interview) => interview.status === 'pending').length;
        const completedInterviews = interviews.filter((interview) => interview.status === 'completed').length;
        const cancelledInterviews = interviews.filter((interview) => interview.status === 'cancelled').length;
        const acceptanceRate = totalOffers ? Math.round((accepted / totalOffers) * 100) : 0;
        const verificationRate = totalOffers ? Math.round((verified / totalOffers) * 100) : 0;
        const interviewCompletionRate = (scheduledInterviews + pendingInterviews + completedInterviews + cancelledInterviews)
          ? Math.round((completedInterviews / (scheduledInterviews + pendingInterviews + completedInterviews + cancelledInterviews)) * 100)
          : 0;

        const acceptedOffers = offers.filter((offer) => offer.status === 'accepted' && offer.accepted_date);
        const averageAcceptanceTime = acceptedOffers.length
          ? Math.round(acceptedOffers.reduce((sum, offer) => {
              const start = new Date(offer.offer_date);
              const end = new Date(offer.accepted_date);
              return sum + Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
            }, 0) / acceptedOffers.length)
          : 0;

        const pendingOfferAging = offers
          .filter((offer) => ['pending', 'signed'].includes(offer.status))
          .map((offer) => {
            const daysPending = Math.max(0, Math.round((Date.now() - new Date(offer.offer_date)) / (1000 * 60 * 60 * 24)));
            let risk = 'Low Risk';
            if (daysPending >= 15) risk = 'High Risk';
            else if (daysPending >= 8) risk = 'Medium Risk';
            else risk = 'Low Risk';
            return {
              candidate: offer.candidate_name,
              daysPending,
              risk,
              company: offer.company,
              offerDate: offer.offer_date
            };
          })
          .sort((a, b) => b.daysPending - a.daysPending);

        const verificationTrend = Object.values(offers.reduce((accumulator, offer) => {
          const key = offer.offer_date;
          if (!accumulator[key]) {
            accumulator[key] = { date: key, verified: 0, tampered: 0 };
          }
          if (offer.verified === 1) accumulator[key].verified += 1;
          else accumulator[key].tampered += 1;
          return accumulator;
        }, {})).sort((a, b) => new Date(a.date) - new Date(b.date));

        const databaseFile = path.join(__dirname, '..', 'database', 'verification.db');
        const sqliteSize = fs.existsSync(databaseFile) ? fs.statSync(databaseFile).size : 0;
        const healthScore = Math.max(70, Math.min(99, 95 - tampered * 2 + Math.max(0, accepted - 1)));

        resolve({
          totalOffers,
          accepted,
          pending,
          rejected,
          acceptanceRate,
          verificationRate,
          verified,
          tampered,
          scheduledInterviews,
          pendingInterviews,
          completedInterviews,
          cancelledInterviews,
          interviewCompletionRate,
          averageAcceptanceTime,
          executiveSummary: {
            trackedOffers: totalOffers,
            acceptanceRate,
            verificationSuccess: verificationRate,
            scheduledInterviews,
            tamperedOffers: tampered
          },
          pendingOfferAging,
          verificationTrend,
          healthSnapshot: {
            database: 'connected',
            sqliteSize,
            lastRefresh: new Date().toISOString(),
            apiStatus: 'healthy',
            serverTime: new Date().toISOString(),
            totalEvents: totalOffers + interviews.length,
            healthScore
          }
        });
      });
    });
  });
}

function getFunnelMetrics() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM offers', (error, offers) => {
      if (error) return reject(error);
      resolve({
        generated: offers.length,
        viewed: offers.filter((offer) => ['pending', 'signed', 'accepted', 'rejected'].includes(offer.status)).length,
        signed: offers.filter((offer) => ['signed', 'accepted'].includes(offer.status)).length,
        accepted: offers.filter((offer) => offer.status === 'accepted').length
      });
    });
  });
}

function getHealthSnapshot() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM offers', (error, offers) => {
      if (error) return reject(error);
      db.all('SELECT * FROM interviews', (error, interviews) => {
        if (error) return reject(error);
        const databaseFile = path.join(__dirname, '..', 'database', 'verification.db');
        const sqliteSize = fs.existsSync(databaseFile) ? fs.statSync(databaseFile).size : 0;
        resolve({
          status: 'healthy',
          database: 'connected',
          lastSync: new Date().toISOString(),
          version: '1.0.0',
          offers: offers.length,
          interviews: interviews.length,
          sqliteSize
        });
      });
    });
  });
}

module.exports = { getDashboardMetrics, getFunnelMetrics, getHealthSnapshot };
