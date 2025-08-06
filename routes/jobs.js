const express = require('express');
const router = express.Router();
const {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getJobStats,
} = require('../controllers/jobController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.route('/')
  .get(getJobs);
 router.post('/createJob', createJob);
router.get('/stats', getJobStats);

router.route('/:id')
  .put(updateJob)
  .delete(deleteJob);

module.exports = router; 