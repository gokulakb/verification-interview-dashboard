const offerModel = require('../models/offerModel');

async function listOffers(req, res) {
  try {
    const offers = await offerModel.getAllOffers();
    res.json(offers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function createOffer(req, res) {
  try {
    const offer = await offerModel.createOffer(req.body);
    res.status(201).json(offer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function acceptOffer(req, res) {
  try {
    const offer = await offerModel.updateOfferAcceptance(req.params.id, 'accepted');
    res.json(offer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function rejectOffer(req, res) {
  try {
    const offer = await offerModel.updateOfferAcceptance(req.params.id, 'rejected');
    res.json(offer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function verifyOffer(req, res) {
  try {
    const result = await offerModel.verifyOffer(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function deleteOffer(req, res) {
  try {
    const result = await offerModel.deleteOffer(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

module.exports = { listOffers, createOffer, acceptOffer, rejectOffer, verifyOffer, deleteOffer };
