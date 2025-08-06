const Job = require('../models/Job');

// @desc    Get all jobs for a user
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res) => {
  try {
    console.log('getJobs called - User ID:', req.user._id); // Debug log
    const jobs = await Job.find({ userId: req.user._id }).sort({ createdAt: -1 });
    console.log('Jobs found:', jobs.length); // Debug log
    res.json(jobs);
  } catch (error) {
    console.error('getJobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res) => {
  try {
    console.log('createJob called - User ID:', req.user._id); // Debug log
    console.log('Job data received:', req.body); // Debug log
    
    const {
      position,
      company,
      location,
      status,
      salary,
      jobType,
      applicationDate,
      interviewDate,
      notes,
      jobUrl
    } = req.body;

    const job = await Job.create({
      userId: req.user._id,
      position,
      company,
      location,
      status,
      salary,
      jobType,
      applicationDate,
      interviewDate,
      notes,
      jobUrl
    });

    console.log('Job created successfully:', job._id); // Debug log
    res.status(201).json(job);
  } catch (error) {
    console.error('createJob error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if job belongs to user
    if (job.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedJob);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if job belongs to user
    if (job.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await job.deleteOne();

    res.json({ message: 'Job removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get job statistics
// @route   GET /api/jobs/stats
// @access  Private
const getJobStats = async (req, res) => {
  try {
    console.log('getJobStats called - User ID:', req.user._id); // Debug log
    const jobs = await Job.find({ userId: req.user._id });
    console.log('Total jobs for stats:', jobs.length); // Debug log
    
    const stats = {
      total: jobs.length,
      applied: jobs.filter(job => job.status === 'Applied').length,
      interview: jobs.filter(job => job.status === 'Interview').length,
      rejected: jobs.filter(job => job.status === 'Rejected').length,
      offer: jobs.filter(job => job.status === 'Offer').length,
      accepted: jobs.filter(job => job.status === 'Accepted').length,
      withdrawn: jobs.filter(job => job.status === 'Withdrawn').length
    };

    console.log('Stats calculated:', stats); // Debug log
    res.json(stats);
  } catch (error) {
    console.error('getJobStats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getJobStats,
}; 