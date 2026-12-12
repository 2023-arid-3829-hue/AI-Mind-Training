const express = require('express');
const protect = require('../middleware/auth');
const { syncScores, getPersonalLeaderboard } = require('../controllers/scoreController');

const router = express.Router();

router.post('/sync', protect, syncScores);
router.get('/leaderboard', protect, getPersonalLeaderboard);

module.exports = router;
