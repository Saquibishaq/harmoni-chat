// const express = require('express');
// const router = express.Router();
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Register Route (you already have this working)
// router.post('/register', async (req, res) => {
//   const { username, password } = req.body;

//   try {
//     const existingUser = await User.findOne({ username });
//     if (existingUser) return res.status(400).json({ msg: 'User already exists' });

//     const newUser = new User({ username, password });  
//     await newUser.save();

//     const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET);

//     res.status(201).json({
//       token,
//       user: {
//         _id: newUser._id,
//         username: newUser.username
//       }
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ msg: 'Server error' });
//   }
// });


// // ✅ Updated Login Route Using model method
// router.post('/login', async (req, res) => {
//   const { username, password } = req.body;

//   try {
//     const user = await User.findOne({ username });
//     if (!user) return res.status(401).json({ msg: 'Invalid credentials (user not found)' });

//     const isMatch = await user.matchPassword(password); // ✅ using model method
//     if (!isMatch) return res.status(401).json({ msg: 'Invalid credentials (username or password mismatch)' });

//     const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

//     res.json({
//       token,
//       user: {
//         _id: user._id,
//         username: user.username
//       }
//     });
//   } catch (err) {
//     console.error('Login Error:', err.message);
//     res.status(500).json({ msg: 'Server error' });
//   }
// });

// module.exports = router;




// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Register
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ msg: 'Missing username or password' });

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ msg: 'User already exists' });

    const newUser = new User({ username, password });
    await newUser.save();

    const token = signToken(newUser._id);
    res.status(201).json({
      token,
      user: { _id: newUser._id, username: newUser.username },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ msg: 'Missing username or password' });

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ msg: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ msg: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({
      token,
      user: { _id: user._id, username: user.username },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
