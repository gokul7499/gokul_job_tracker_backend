const User = require('../models/User');
const multer = require('multer');
const path = require('path');

console.log('🔧 Profile controller loaded');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/') // Make sure this directory exists
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPG, PNG, GIF, WebP) are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // Increased to 10MB limit
  }
});

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    console.log('📞 getProfile called for user:', req.user._id);
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    console.error('getProfile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    console.log('📞 updateProfile called for user:', req.user._id);
    console.log('📞 updateProfile data:', req.body);
    
    const {
      firstName,
      lastName,
      username,
      email,
      dateOfBirth,
      password,
      profileImage
    } = req.body;

    // Find user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if username is being changed and if it's already taken
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ message: 'Username already taken' });
      }
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already taken' });
      }
    }

    // Update fields
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (username !== undefined) user.username = username;
    if (email !== undefined) user.email = email;
    if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
    if (profileImage !== undefined) user.profileImage = profileImage;

    // Update name field if firstName or lastName changed
    if (firstName !== undefined || lastName !== undefined) {
      const newFirstName = firstName !== undefined ? firstName : (user.firstName || '');
      const newLastName = lastName !== undefined ? lastName : (user.lastName || '');
      const newName = `${newFirstName} ${newLastName}`.trim();
      
      // Ensure name is not empty (required field)
      if (newName) {
        user.name = newName;
      } else {
        // If both firstName and lastName are empty, keep the original name
        user.name = user.name || 'User';
      }
    }

    // Update password if provided
    if (password) {
      user.password = password;
    }

    // Save user
    const updatedUser = await user.save();

    // Return user without password
    const userResponse = {
      _id: updatedUser._id,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      dateOfBirth: updatedUser.dateOfBirth,
      profileImage: updatedUser.profileImage,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt
    };

    res.json(userResponse);
  } catch (error) {
    console.error('updateProfile error:', error);
    
    // Handle specific validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ message: `${field} already exists` });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload profile image
// @route   POST /api/profile/upload-image
// @access  Private
const uploadProfileImage = async (req, res) => {
  try {
    console.log('📞 uploadProfileImage called for user:', req.user._id);
    console.log('📞 uploadProfileImage file:', req.file);
    console.log('📞 uploadProfileImage body:', req.body);
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create the file URL
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    // Update user's profile image
    user.profileImage = fileUrl;
    await user.save();

    console.log('✅ Profile image saved:', fileUrl);

    res.json({ 
      message: 'Profile image uploaded successfully',
      profileImage: fileUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('uploadProfileImage error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Export the upload middleware for use in routes
const uploadMiddleware = upload.single('profileImage');

module.exports = {
  getProfile,
  updateProfile,
  uploadProfileImage,
  uploadMiddleware
}; 