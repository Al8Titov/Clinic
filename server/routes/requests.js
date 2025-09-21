const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Request = require('../models/Request');
const auth = require('../middleware/auth');

const router = express.Router();

// Создание новой заявки (публичный endpoint)
router.post('/', [
  body('fullName').trim().isLength({ min: 2 }).withMessage('ФИО должно содержать минимум 2 символа'),
  body('phone').trim().isLength({ min: 10 }).withMessage('Номер телефона должен содержать минимум 10 символов'),
  body('problem').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, phone, problem } = req.body;

    const request = new Request({
      fullName,
      phone,
      problem: problem || ''
    });

    await request.save();

    res.status(201).json({
      message: 'Заявка успешно отправлена',
      request: {
        id: request._id,
        fullName: request.fullName,
        phone: request.phone,
        problem: request.problem,
        createdAt: request.createdAt
      }
    });
  } catch (error) {
    console.error('Ошибка создания заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение всех заявок (только для авторизованных пользователей)
router.get('/', auth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Страница должна быть положительным числом'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Лимит должен быть от 1 до 100'),
  query('search').optional().trim(),
  query('sortBy').optional().isIn(['createdAt', 'fullName', 'status']).withMessage('Недопустимое поле для сортировки'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Порядок сортировки должен быть asc или desc')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder || 'desc';

    // Построение запроса
    let query = {};
    if (search) {
      query = {
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { problem: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Сортировка
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Подсчет общего количества
    const total = await Request.countDocuments(query);

    // Получение заявок с пагинацией
    const requests = await Request.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v');

    res.json({
      requests,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Ошибка получения заявок:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновление статуса заявки
router.patch('/:id/status', auth, [
  body('status').isIn(['new', 'in_progress', 'completed']).withMessage('Недопустимый статус'),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { status, notes } = req.body;

    const request = await Request.findByIdAndUpdate(
      id,
      { status, notes },
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({ message: 'Заявка не найдена' });
    }

    res.json({
      message: 'Статус заявки обновлен',
      request
    });
  } catch (error) {
    console.error('Ошибка обновления заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение заявки по ID
router.get('/:id', auth, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: 'Заявка не найдена' });
    }

    res.json(request);
  } catch (error) {
    console.error('Ошибка получения заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;

