const express = require('express');
const offerController = require('../controllers/offerController');
const verificationMiddleware = require('../middleware/verification');

const router = express.Router();

router.get('/', offerController.listOffers);
router.post('/', verificationMiddleware, offerController.createOffer);
router.put('/:id/accept', offerController.acceptOffer);
router.put('/:id/reject', offerController.rejectOffer);
router.get('/verify/:id', offerController.verifyOffer);
router.delete('/:id', offerController.deleteOffer);

module.exports = router;
