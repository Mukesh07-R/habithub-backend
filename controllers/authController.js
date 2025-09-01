const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');



// REGISTER a new user
exports.register = async (req, res) => {
    const { email, password ,name } = req.body;

    // ✅ Check required fields
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
    }

    try {
        // ✅ Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        // ✅ Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        // ✅ Create and save new user
        const newUser = new User({ email, password: hashedPassword,name });
        await newUser.save();

        // ✅ Create JWT token (valid for 1 day)
        const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, { expiresIn: "1d" } );

        // Send token + user info
        res.status(201).json({ token, user: {  id: newUser._id, email: newUser.email,name: newUser.name || ""}  });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

// LOGIN an existing user
exports.login = async (req, res) => {
    const { email, password } = req.body;

    // ✅ Check required fields
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
    }

    try {
        // ✅ Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ Compare entered password with hashed password in DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // ✅ Create JWT token (valid for 1 day)
        const token = jwt.sign( { userId: user._id },process.env.JWT_SECRET, { expiresIn: "1d" });

        // Send token + user info
        res.json({  token , user: {  id: user._id, email: user.email, name: user.name || ""}});

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};