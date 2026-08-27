import mongoose from 'mongoose';

const botResponseSchema = new mongoose.Schema({
  intentName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  displayName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['general', 'admission', 'programs', 'contact', 'about'],
    default: 'general'
  },
  trainingPhrases: [{
    type: String,
    trim: true
  }],
  responses: [{
    text: {
      type: String,
      required: true
    },
    image: {
      type: String  // URL or path to image
    },
    buttons: [{
      title: String,
      payload: String
    }]
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  metadata: {
    usageCount: { type: Number, default: 0 },
    lastUsed: Date,
    averageConfidence: Number
  }
}, {
  timestamps: true
});

const BotResponse = mongoose.model('BotResponse', botResponseSchema);

export default BotResponse;
