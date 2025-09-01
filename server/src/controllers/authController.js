const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');


const register = async (req, res) => {
try {
const { name, email, password } = req.body;
if (!email || !password) return res.status(400).json({ message: 'Email and password required' });


const existing = await User.findOne({ email });
if (existing) return res.status(400).json({ message: 'Email already in use' });


const hash = await bcrypt.hash(password, 10);
const user = await User.create({ name, email, password: hash });


const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


const login = async (req, res) => {
try {
const { email, password } = req.body;
if (!email || !password) return res.status(400).json({ message: 'Email and password required' });


const user = await User.findOne({ email });
if (!user) return res.status(400).json({ message: 'Invalid credentials' });


const ok = await bcrypt.compare(password, user.password);
if (!ok) return res.status(400).json({ message: 'Invalid credentials' });


const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


module.exports = { register, login }; 