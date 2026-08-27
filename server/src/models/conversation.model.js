// src/models/conversation.model.js
import mongoose from 'mongoose';

/**
 * MESSAGE SCHEMA
 * Represents individual messages within a conversation
 * Embedded as subdocuments in Conversation
 */
const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    required: [true, 'Sender is required'],
    enum: {
      values: ['user', 'bot'],
      message: 'Sender must be either "user" or "bot"'
    },
    trim: true
  },
  text: {
    type: String,
    required: [true, 'Message text is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true // Index for faster sorting
  },
  metadata: {
    intent: String,        // Rasa detected intent
    confidence: Number,    // Rasa confidence score
    entities: [String]     // Extracted entities
  }
}, {
  _id: true // Each message gets its own ID
});

/**
 * CONVERSATION SCHEMA
 * Represents a complete chat conversation between user and bot
 */
const conversationSchema = new mongoose.Schema({
  // Unique session identifier (UUID from frontend)
  sessionId: {
    type: String,
    required: [true, 'Session ID is required'],
    unique: true,
    index: true, // Index for fast lookups
    trim: true
  },

  // User's selected role (Student/Donor/Mentor/General)
  userRole: {
    type: String,
    required: [true, 'User role is required'],
    enum: {
      values: ['student', 'donor', 'mentor', 'general'],
      message: 'Role must be: student, donor, mentor, or general'
    },
    lowercase: true,
    trim: true,
    index: true // Index for role-based analytics
  },

  // Array of messages in this conversation
  messages: {
    type: [messageSchema],
    default: [],
    validate: {
      validator: function(messages) {
        return messages.length <= 500; // Max 500 messages per conversation
      },
      message: 'Conversation cannot exceed 500 messages'
    }
  },

  // Metadata about the user/session
  metadata: {
    ipAddress: {
      type: String,
      trim: true
    },
    userAgent: {
      type: String,
      trim: true
    },
    referrer: {
      type: String,
      trim: true
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      default: 'unknown'
    },
    browserName: String,
    location: {
      country: String,
      city: String
    }
  },

  // Conversation status
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  // Conversation statistics
  stats: {
    messageCount: {
      type: Number,
      default: 0
    },
    userMessageCount: {
      type: Number,
      default: 0
    },
    botMessageCount: {
      type: Number,
      default: 0
    },
    duration: {
      type: Number, // Duration in seconds
      default: 0
    },
    lastActivityAt: {
      type: Date,
      default: Date.now
    }
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true, // Automatically manage createdAt and updatedAt
  collection: 'conversations' // Explicit collection name
});

/**
 * INDEXES FOR PERFORMANCE
 * Compound indexes for common query patterns
 */
// Index for role + date queries (analytics)
conversationSchema.index({ userRole: 1, createdAt: -1 });

// Index for active sessions
conversationSchema.index({ isActive: 1, updatedAt: -1 });

// Index for session lookup with role
conversationSchema.index({ sessionId: 1, userRole: 1 });

/**
 * VIRTUAL PROPERTIES
 * Computed properties that don't get stored in DB
 */
// Get total message count
conversationSchema.virtual('totalMessages').get(function() {
  return this.messages.length;
});

// Get first message timestamp
conversationSchema.virtual('startedAt').get(function() {
  return this.messages.length > 0 ? this.messages[0].timestamp : this.createdAt;
});

// Get last message timestamp
conversationSchema.virtual('lastMessageAt').get(function() {
  const msgCount = this.messages.length;
  return msgCount > 0 ? this.messages[msgCount - 1].timestamp : this.updatedAt;
});

/**
 * MIDDLEWARE (HOOKS)
 * Functions that run before/after certain operations
 */

// Before saving, update stats
conversationSchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    // Update message counts
    this.stats.messageCount = this.messages.length;
    this.stats.userMessageCount = this.messages.filter(m => m.sender === 'user').length;
    this.stats.botMessageCount = this.messages.filter(m => m.sender === 'bot').length;
    
    // Update last activity
    if (this.messages.length > 0) {
      const lastMsg = this.messages[this.messages.length - 1];
      this.stats.lastActivityAt = lastMsg.timestamp;
    }
    
    // Calculate duration (time between first and last message)
    if (this.messages.length >= 2) {
      const firstMsg = this.messages[0];
      const lastMsg = this.messages[this.messages.length - 1];
      this.stats.duration = Math.floor((lastMsg.timestamp - firstMsg.timestamp) / 1000);
    }
  }
  
  next();
});

// Before updating, set updatedAt
conversationSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updatedAt: Date.now() });
  next();
});

/**
 * STATIC METHODS
 * Custom methods called on the Model itself
 */

// Get active conversations by role
conversationSchema.statics.getActiveByRole = function(role) {
  return this.find({
    userRole: role,
    isActive: true
  }).sort({ updatedAt: -1 });
};

// Get conversation statistics for a date range
conversationSchema.statics.getStats = async function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: '$userRole',
        totalConversations: { $sum: 1 },
        totalMessages: { $sum: '$stats.messageCount' },
        avgMessagesPerConversation: { $avg: '$stats.messageCount' },
        avgDuration: { $avg: '$stats.duration' }
      }
    }
  ]);
};

// Find conversation by session ID
conversationSchema.statics.findBySession = function(sessionId) {
  return this.findOne({ sessionId });
};

/**
 * INSTANCE METHODS
 * Custom methods called on document instances
 */

// Add a new message to conversation
conversationSchema.methods.addMessage = async function(sender, text, metadata = {}) {
  this.messages.push({
    sender,
    text,
    timestamp: new Date(),
    metadata
  });
  
  await this.save();
  return this;
};

// End the conversation
conversationSchema.methods.endConversation = async function() {
  this.isActive = false;
  this.updatedAt = Date.now();
  await this.save();
  return this;
};

// Get conversation summary
conversationSchema.methods.getSummary = function() {
  return {
    sessionId: this.sessionId,
    role: this.userRole,
    messageCount: this.stats.messageCount,
    duration: this.stats.duration,
    startedAt: this.createdAt,
    lastActivity: this.stats.lastActivityAt,
    isActive: this.isActive
  };
};

/**
 * EXPORT MODEL
 */
const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
