const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    foodType: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    expiryTime: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['available', 'accepted', 'completed', 'expired'],
        default: 'available'
    },
    acceptedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient querying
donationSchema.index({ status: 1, location: 1, expiryTime: 1 });

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation; 