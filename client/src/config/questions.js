/**
 * Role-based Questions Configuration
 * Define questions for each user role
 */

export const ROLE_QUESTIONS = {
  student: [
    { id: 1, text: '🎓 How to apply for admission?', query: 'How to apply for admission?' },
    { id: 2, text: '📋 What are the eligibility criteria?', query: 'What are the eligibility criteria for VSM?' },
    { id: 3, text: '📝 What documents do I need?', query: 'What documents are required for admission?' },
    { id: 4, text: '💰 What financial support is available?', query: 'Tell me about scholarships and financial aid' },
    { id: 5, text: '📚 What programs do you offer?', query: 'What programs does VSM offer?' },
    { id: 6, text: '👨‍🏫 How does mentorship work?', query: 'Tell me about the mentor-student program' },
    { id: 7, text: '📅 What is the admission timeline?', query: 'What is the admission timeline?' },
    { id: 8, text: '📞 How do I contact VSM?', query: 'How can I contact VSM Thane?' }
  ],
  
  donor: [
    { id: 1, text: '💰 How can I donate?', query: 'How can I donate to VSM?' },
    { id: 2, text: '📊 How are donations used?', query: 'How does VSM use donations?' },
    { id: 3, text: '🏆 What are sponsorship options?', query: 'Tell me about sponsorship programs' },
    { id: 4, text: '📄 Is donation tax deductible?', query: 'Is my donation tax deductible?' },
    { id: 5, text: '🎯 What impact will my donation make?', query: 'What is the impact of donations?' },
    { id: 6, text: '📞 How do I contact the donation team?', query: 'How can I contact the donation department?' },
    { id: 7, text: '🏦 What are the payment methods?', query: 'What payment methods do you accept?' },
    { id: 8, text: '📈 Can I get donation reports?', query: 'How can I track my donation impact?' }
  ],
  
  mentor: [
    { id: 1, text: '👨‍🏫 How to become a mentor?', query: 'How can I become a mentor at VSM?' },
    { id: 2, text: '📋 What are mentor responsibilities?', query: 'What are the responsibilities of a mentor?' },
    { id: 3, text: '⏱️ What is the time commitment?', query: 'How much time does mentoring require?' },
    { id: 4, text: '🎓 What qualifications do I need?', query: 'What qualifications are required to be a mentor?' },
    { id: 5, text: '📚 What training is provided?', query: 'What training do mentors receive?' },
    { id: 6, text: '🤝 How are mentors matched with students?', query: 'How does the mentor-student matching work?' },
    { id: 7, text: '📞 How do I apply?', query: 'How do I apply to become a mentor?' },
    { id: 8, text: '💬 Can I talk to current mentors?', query: 'Can I connect with existing mentors?' }
  ],
  
  general: [
    { id: 1, text: '📖 What is VSM Thane?', query: 'Tell me about VSM Thane' },
    { id: 2, text: '🎯 What is VSM\'s mission?', query: 'What is the mission of VSM?' },
    { id: 3, text: '📅 When was VSM founded?', query: 'When was VSM Thane founded?' },
    { id: 4, text: '📍 Where is VSM located?', query: 'Where is VSM Thane located?' },
    { id: 5, text: '🏆 What are VSM\'s achievements?', query: 'What has VSM achieved?' },
    { id: 6, text: '👥 How many students has VSM helped?', query: 'How many students has VSM helped?' },
    { id: 7, text: '🌐 How can I visit VSM?', query: 'Can I visit the VSM office?' },
    { id: 8, text: '📧 How do I contact VSM?', query: 'What are the contact details?' }
  ]
};

// Role metadata
export const ROLE_INFO = {
  student: {
    title: 'Student',
    emoji: '👨‍🎓',
    description: 'Looking for admission or program information',
    color: 'from-blue-600 to-cyan-600'
  },
  donor: {
    title: 'Donor',
    emoji: '💰',
    description: 'Want to support VSM through donations',
    color: 'from-green-600 to-emerald-600'
  },
  mentor: {
    title: 'Mentor / KP',
    emoji: '👨‍🏫',
    description: 'Interested in mentoring students',
    color: 'from-purple-600 to-pink-600'
  },
  general: {
    title: 'General',
    emoji: '❓',
    description: 'General questions about VSM',
    color: 'from-orange-600 to-red-600'
  }
};
