const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Answer text is required'],
        trim: true,
        minlength: [1, 'Answer must be at least 1 character'],
        maxlength: [75, 'Answer cannot exceed 75 characters']
    },
    isCorrect: {
        type: Boolean,
        required: [true, 'isCorrect field is required']
    }
}, { _id: false });

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true,
        minlength: [1, 'Question must be at least 1 character'],
        maxlength: [200, 'Question cannot exceed 200 characters']
    },
    imageUrl: {
        type: String,
        trim: true,
        default: null
    },
    timeLimit: {
        type: Number,
        required: [true, 'Time limit is required'],
        min: [5, 'Time limit must be at least 5 seconds'],
        max: [120, 'Time limit cannot exceed 120 seconds'],
        default: 20
    },
    pointValue: {
        type: Number,
        required: [true, 'Point value is required'],
        min: [100, 'Point value must be at least 100'],
        max: [2000, 'Point value cannot exceed 2000'],
        default: 1000
    },
    answers: {
        type: [answerSchema],
        validate: {
            validator: function (answers) {
                // Must have 2-4 answers
                if (answers.length < 2 || answers.length > 4) {
                    return false;
                }
                // Exactly one answer must be correct
                const correctCount = answers.filter(a => a.isCorrect).length;
                return correctCount === 1;
            },
            message: 'Each question must have 2-4 answers with exactly one correct answer'
        }
    }
}, { _id: false });

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Quiz title is required'],
        trim: true,
        minlength: [1, 'Title must be at least 1 character'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters'],
        default: ''
    },
    createdBy: {
        type: String,
        default: 'admin'
    },
    questions: {
        type: [questionSchema],
        validate: {
            validator: function (questions) {
                return questions.length >= 1 && questions.length <= 50;
            },
            message: 'Quiz must have between 1 and 50 questions'
        }
    },
    tags: {
        type: [String],
        default: []
    },
    isPublic: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes for performance
quizSchema.index({ createdAt: -1 });
quizSchema.index({ createdBy: 1, createdAt: -1 });
quizSchema.index({ title: 'text', description: 'text' });

// Virtual for question count
quizSchema.virtual('questionCount').get(function () {
    return this.questions.length;
});

// Ensure virtuals are included in JSON
quizSchema.set('toJSON', { virtuals: true });
quizSchema.set('toObject', { virtuals: true });

const Quiz = mongoose.model('Quiz', quizSchema);

module.exports = Quiz;
