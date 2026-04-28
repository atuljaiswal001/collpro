const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const run = async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017/ai-todo-app');
  const salt = await bcrypt.genSalt(10);
  const password = await bcrypt.hash('password123', salt);
  await User.create({name: 'Demo User', email: 'demo@example.com', password});
  console.log('User created');
  process.exit();
};
run();
