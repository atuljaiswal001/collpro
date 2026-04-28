const mongoose = require('mongoose');
const Task = require('./models/Task');
const User = require('./models/User');

const seedData = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/ai-todo-app');
    console.log('MongoDB Connected for Seeding');

    let user = await User.findOne();
    if (!user) {
      console.log('No user found, creating mock user...');
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const password = await bcrypt.hash('password123', salt);
      user = await User.create({name: 'Demo User', email: 'demo@example.com', password});
    }

    const today = new Date();
    
    const mockTasks = [
      {
        title: 'Review weekly progress report',
        status: 'completed',
        priority: 'medium',
        user: user._id,
        createdAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Submit tax documents',
        status: 'completed',
        priority: 'high',
        user: user._id,
        createdAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Team meeting sync',
        status: 'completed',
        priority: 'low',
        user: user._id,
        createdAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Grocery shopping',
        status: 'completed',
        priority: 'low',
        user: user._id,
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        title: 'Fix critical production bug',
        status: 'completed',
        priority: 'high',
        user: user._id,
        createdAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        completedAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000)
      }
    ];

    await Task.insertMany(mockTasks);
    console.log('Mock historical tasks injected successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Error with seed:', error);
    process.exit(1);
  }
};

seedData();
