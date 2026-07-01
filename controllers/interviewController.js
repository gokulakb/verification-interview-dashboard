const interviewModel = require('../models/interviewModel');

async function listInterviews(req, res) {
  try {
    const interviews = await interviewModel.getAllInterviews();
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function createInterview(req, res) {
  try {
    const interview = await interviewModel.createInterview(req.body);
    res.status(201).json(interview);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function updateInterview(req, res) {
  try {
    const interview = await interviewModel.updateInterview(req.params.id, req.body);
    res.json(interview);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function deleteInterview(req, res) {
  try {
    const interview = await interviewModel.deleteInterview(req.params.id);
    res.json(interview);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

module.exports = { listInterviews, createInterview, updateInterview, deleteInterview };
