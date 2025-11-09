import { Request, Response } from 'express';
import User from '../models/User';
import Referral from '../models/Referral';
import { generateReferralCode, generateToken } from '../utils/helpers';

/**
 * Register a new user
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, referralCode } = req.body;

    // Validation
    if (!email || !password || !name) {
      res.status(400).json({ error: 'All fields are required' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    // Generate unique referral code
    let userReferralCode = generateReferralCode(name);
    let codeExists = await User.findOne({ referralCode: userReferralCode });
    
    // Ensure uniqueness
    while (codeExists) {
      userReferralCode = generateReferralCode(name);
      codeExists = await User.findOne({ referralCode: userReferralCode });
    }

    // Create user
    const user = new User({
      email,
      password,
      name,
      referralCode: userReferralCode,
      referredBy: referralCode || null
    });

    await user.save();

    // If user was referred, create referral record
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) {
        await Referral.create({
          referrerId: referrer._id,
          referredId: user._id,
          status: 'pending'
        });
      }
    }

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        referralCode: user.referralCode,
        credits: user.credits
      }
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

/**
 * Login user
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        referralCode: user.referralCode,
        credits: user.credits
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};