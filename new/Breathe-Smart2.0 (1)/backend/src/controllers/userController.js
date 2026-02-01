const User = require('../models/User');

// Create or Update User Profile
exports.updateProfile = async (req, res) => {
    try {
        const { userId, healthCondition, ageGroup } = req.body;

        if (!userId || !ageGroup) {
            return res.status(400).json({ error: 'UserId and AgeGroup are required' });
        }

        let user = await User.findOne({ userId });

        if (user) {
            user.healthCondition = healthCondition || user.healthCondition;
            user.ageGroup = ageGroup;
        } else {
            user = new User({ userId, healthCondition, ageGroup });
        }

        await user.save();
        res.json({ message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findOne({ userId });
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
