import mongoose from 'mongoose';

const trainingLogSchema = new mongoose.Schema({
  version: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'failed'],
    default: 'pending'
  },
  triggeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  modelPath: {
    type: String
  },
  changes: [{
    type: {
      type: String,
      enum: ['response-added', 'response-updated', 'response-deleted', 'intent-added']
    },
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  metrics: {
    accuracy: Number,
    trainingTime: Number,  // seconds
    dataSize: Number
  },
  logs: {
    type: String  // Training output logs
  },
  error: {
    type: String
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const TrainingLog = mongoose.model('TrainingLog', trainingLogSchema);

export default TrainingLog;
