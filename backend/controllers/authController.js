const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require('crypto');
const User = require("../models/User");

const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Name, email and password are required",
        });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      success: true,
      token: createToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    res.json({
      success: true,
      token: createToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

const guest = async (req, res, next) => {
  try {
    const { installationId } = req.body;
    if (typeof installationId !== 'string' || installationId.length < 8 || installationId.length > 100) {
      return res.status(400).json({ success: false, message: 'A valid installation ID is required' });
    }

    // Reusing the same local ID returns the same anonymous player profile.
    let user = await User.findOne({ installationId }).select('+installationId');
    if (!user) {
      const suffix = installationId.slice(-4).toUpperCase();
      const privateGuestEmail = `${crypto.createHash('sha256').update(installationId).digest('hex')}@guest.invalid`;
      user = await User.create({ name: `Guest-${suffix}`, email: privateGuestEmail, installationId });
    }

    res.json({
      success: true,
      token: createToken(user._id),
      user: { id: user._id, name: user.name, isGuest: true },
    });
  } catch (error) {
    // Two tabs can create the same profile at once; read the profile created by the other tab.
    if (error.code === 11000 && req.body.installationId) {
      try {
        const user = await User.findOne({ installationId: req.body.installationId }).select('+installationId');
        if (user) {
          return res.json({ success: true, token: createToken(user._id), user: { id: user._id, name: user.name, isGuest: true } });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }
    next(error);
  }
};

module.exports = { register, login, guest };
