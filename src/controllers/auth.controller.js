const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { sendMail } = require('../utils/mailer');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  picture: u.picture,
});

const sendWelcome = (user) =>
  sendMail({
    to: user.email,
    subject: 'Welcome!',
    text: `Hi ${user.name}, your account has been created.`,
    html: `<p>Hi <b>${user.name}</b>, your account has been created.</p>`,
  }).catch((e) => console.error('Email failed:', e.message));

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Role is NEVER taken from the request body: everyone signs up as "user".
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed, lastLoginAt: new Date() });

    sendWelcome(user);
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Account exists but was created with Google and has no password
    if (user && !user.password) {
      return res.status(400).json({ message: 'This account uses Google sign-in' });
    }

    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    user.lastLoginAt = new Date();
    await user.save();

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

// Frontend sends the Google ID token: { "idToken": "..." }
exports.google = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ message: 'idToken is required' });

    // Verify the token with Google (signature, audience, expiry)
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ message: 'Invalid Google token' });
    }

    if (!payload.email_verified) {
      return res.status(401).json({ message: 'Google email not verified' });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });
    let isNew = false;

    if (!user) {
      // First time: save them in our database
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        picture: payload.picture,
        authProvider: 'google',
      });
      isNew = true;
    } else {
      // Existing user (maybe signed up with a password before): link Google to the account
      if (!user.googleId) user.googleId = payload.sub;
      if (payload.picture) user.picture = payload.picture;
    }

    user.lastLoginAt = new Date();
    await user.save();

    if (isNew) sendWelcome(user);
    res.status(isNew ? 201 : 200).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });

// Let a logged-in user opt in/out of emails: { "emailOptIn": false }
exports.updateEmailPrefs = async (req, res, next) => {
  try {
    if (typeof req.body.emailOptIn !== 'boolean') {
      return res.status(400).json({ message: 'emailOptIn must be true or false' });
    }
    req.user.emailOptIn = req.body.emailOptIn;
    await req.user.save();
    res.json({ emailOptIn: req.user.emailOptIn });
  } catch (err) {
    next(err);
  }
};
