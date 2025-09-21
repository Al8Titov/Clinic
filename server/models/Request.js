const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  problem: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['new', 'in_progress', 'completed'],
    default: 'new'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Индексы для поиска и сортировки
requestSchema.index({ createdAt: -1 });
requestSchema.index({ fullName: 'text', phone: 'text', problem: 'text' });

module.exports = mongoose.model('Request', requestSchema);

