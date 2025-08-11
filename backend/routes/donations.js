const express = require('express');
const router = express.Router();
const Donation = require('../models/Donation');
const User = require('../models/User');
const { auth, checkRole } = require('../middleware/auth');
const nodemailer = require('nodemailer');

// Create donation (Donor only)
router.post('/', auth, checkRole(['donor']), async (req, res) => {
    try {
        const { foodType, quantity, location, expiryTime } = req.body;
        
        const donation = new Donation({
            donorId: req.user._id,
            foodType,
            quantity,
            location,
            expiryTime
        });

        await donation.save();
        res.status(201).json(donation);
    } catch (error) {
        res.status(500).json({ message: 'Error creating donation', error: error.message });
    }
});

// Get all donations (with filters)
router.get('/', auth, async (req, res) => {
    try {
        const { location, status, expiryTime } = req.query;
        const query = {};

        if (location) {
            query.location = new RegExp(location, 'i');
        }
        if (status) {
            query.status = status;
        }
        if (expiryTime) {
            query.expiryTime = { $gte: new Date(expiryTime) };
        }

        const donations = await Donation.find(query)
            .populate('donorId', 'name email location')
            .populate('acceptedBy', 'name email location')
            .sort({ createdAt: -1 });

        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching donations', error: error.message });
    }
});

// Accept donation (NGO only)
router.patch('/:id/accept', auth, checkRole(['ngo']), async (req, res) => {
    try {
        const donation = await Donation.findById(req.params.id);
        
        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        if (donation.status !== 'available') {
            return res.status(400).json({ message: 'Donation is no longer available' });
        }

        donation.status = 'accepted';
        donation.acceptedBy = req.user._id;
        await donation.save();

        // Send email notification to donor
        /*
        const donor = await User.findById(donation.donorId);
        if (donor && donor.email) {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: donor.email,
                subject: 'Your Donation Has Been Accepted',
                html: `
                    <h1>Your Donation Has Been Accepted!</h1>
                    <p>Your donation of ${donation.foodType} has been accepted by ${req.user.name}.</p>
                    <p>Please contact them to arrange pickup.</p>
                `
            });
        }
        */

        res.json(donation);
    } catch (error) {
        res.status(500).json({ message: 'Error accepting donation', error: error.message });
    }
});

// Get user's donations
router.get('/my-donations', auth, async (req, res) => {
    try {
        const donations = await Donation.find({
            $or: [
                { donorId: req.user._id },
                { acceptedBy: req.user._id }
            ]
        })
        .populate('donorId', 'name email location')
        .populate('acceptedBy', 'name email location')
        .sort({ createdAt: -1 });

        res.json(donations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching donations', error: error.message });
    }
});

module.exports = router; 