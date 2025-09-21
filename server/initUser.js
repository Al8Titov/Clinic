const mongoose = require('mongoose');
const User = require('./models/User');
const config = require('./config');

async function initUser() {
  try {
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Проверяем, есть ли уже пользователи
    const existingUser = await User.findOne();
    if (existingUser) {
      console.log('Пользователь уже существует');
      process.exit(0);
    }

    // Создаем оператора
    const operator = new User({
      email: 'operator@clinic.com',
      password: 'operator123',
      role: 'operator'
    });

    await operator.save();
    console.log('Оператор создан успешно:');
    console.log('Email: operator@clinic.com');
    console.log('Пароль: operator123');
    
    process.exit(0);
  } catch (error) {
    console.error('Ошибка создания пользователя:', error);
    process.exit(1);
  }
}

initUser();

