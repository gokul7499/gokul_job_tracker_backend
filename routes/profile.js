const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadProfileImage, uploadMiddleware } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

console.log('🔧 Setting up profile routes...');

// Test route (no auth required)
router.get('/test', (req, res) => {
  res.json({ message: 'Profile routes are working!' });
});

// All routes are protected
router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);

// File upload route with error handling
router.post('/upload-image', (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          message: 'File too large. Maximum size is 10MB.' 
        });
      }
      if (err.message === 'Only image files are allowed!') {
        return res.status(400).json({ 
          message: 'Only image files (JPG, PNG, GIF) are allowed.' 
        });
      }
      return res.status(400).json({ 
        message: 'File upload error: ' + err.message 
      });
    }
    next();
  });
}, uploadProfileImage);

console.log('✅ Profile routes configured:');
console.log('  - GET /api/profile/test (public)');
console.log('  - GET /api/profile (protected)');
console.log('  - PUT /api/profile (protected)');
console.log('  - POST /api/profile/upload-image (protected, with file upload, 10MB limit)');

module.exports = router;