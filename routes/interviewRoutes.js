const express = require('express');
const interviewController = require('../controllers/interviewController');

const router = express.Router();

router.get('/', interviewController.listInterviews);
router.post('/', interviewController.createInterview);
router.put('/:id', interviewController.updateInterview);
router.delete('/:id', interviewController.deleteInterview);

module.exports = router;
