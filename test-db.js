const mongoose = require('mongoose');
const Job = require('./models/Job');
const User = require('./models/User');
require('dotenv').config();

async function testDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Check if there are any users
    const users = await User.find({});
    console.log('📊 Total users in database:', users.length);
    
    if (users.length > 0) {
      console.log('👤 Sample user:', {
        id: users[0]._id,
        name: users[0].name,
        email: users[0].email
      });

      // Check if there are any jobs for the first user
      const jobs = await Job.find({ userId: users[0]._id });
      console.log('💼 Total jobs for first user:', jobs.length);
      
      if (jobs.length > 0) {
        console.log('📋 Sample job:', {
          id: jobs[0]._id,
          position: jobs[0].position,
          company: jobs[0].company,
          status: jobs[0].status,
          userId: jobs[0].userId
        });
      }
    }

    // Check all jobs in database
    const allJobs = await Job.find({});
    console.log('📊 Total jobs in database:', allJobs.length);

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Database test error:', error);
  }
}

testDatabase(); 