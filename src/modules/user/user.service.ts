import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { UserModel } from './user.model';
import { RevokedTokenModel } from './revoked-token.model';

export class UserService {
  private jwtSecret = process.env.JWT_SECRET || 'secretKey';

  private generateToken(user: { _id: unknown; email?: string }) {
    const id = String(user._id);
    return jwt.sign({ id, userId: id, email: user.email }, this.jwtSecret, {
      expiresIn: '7d',
    });
  }

  private generateOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  async signup(data: { name?: string; username?: string; email: string; password: string }) {
    const normalizedEmail = data.email.toLowerCase().trim();
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (existing) {
      throw new Error('Email already exists');
    }

    const displayName = (data.name || data.username || normalizedEmail.split('@')[0]).trim();
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const otp = this.generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await UserModel.create({
      name: displayName,
      username: data.username || displayName,
      email: normalizedEmail,
      password: hashedPassword,
      isVerified: false,
      otpCode: otp,
      otpExpiresAt,
    });

    console.log(`[Email Verification OTP for ${user.email}]: ${otp}`);

    return {
      message: 'User registered. OTP sent for email verification.',
      otp,
      userId: user._id,
    };
  }

  async sendVerificationOtp(email: string) {
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      throw new Error('User not found');
    }

    const otp = this.generateOtp();
    user.otpCode = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`[Verification OTP for ${user.email}]: ${otp}`);
    return { message: 'Verification OTP sent', otp };
  }

  async verifyEmailOtp(email: string, otp: string) {
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      throw new Error('User not found');
    }

    if (
      !user.otpCode ||
      user.otpCode !== String(otp).trim() ||
      !user.otpExpiresAt ||
      new Date(user.otpExpiresAt).getTime() < Date.now()
    ) {
      throw new Error('Invalid or expired OTP');
    }

    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    await user.save();

    return { message: 'Email verified successfully' };
  }

  async login(data: { email: string; password: string }) {
    const normalizedEmail = data.email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user || !user.password) {
      throw new Error('Invalid credentials');
    }

    if (user.lockUntil && new Date(user.lockUntil).getTime() > Date.now()) {
      const remainingSeconds = Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 1000);
      throw new Error(
        `Account temporarily locked due to too many failed login attempts. Try again in ${remainingSeconds} seconds.`
      );
    }

    if (user.lockUntil && new Date(user.lockUntil).getTime() <= Date.now()) {
      user.lockUntil = null;
      user.failedLoginAttempts = 0;
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 5 * 60 * 1000);
        user.failedLoginAttempts = 0;
        await user.save();
        throw new Error(
          'Too many failed login attempts. Account locked for 5 minutes.'
        );
      }
      await user.save();
      throw new Error('Invalid credentials');
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;

    if (user.twoFactorEnabled) {
      const otp = this.generateOtp();
      user.twoFactorOtpCode = otp;
      user.twoFactorOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      console.log(`[2FA Login OTP for ${user.email}]: ${otp}`);
      return {
        message: '2-step verification OTP sent to your email. Please confirm login.',
        requiresTwoFactor: true,
        otp,
      };
    }

    await user.save();
    const token = this.generateToken(user);
    return {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name || user.username,
        email: user.email,
        isVerified: user.isVerified,
        twoFactorEnabled: Boolean(user.twoFactorEnabled),
      },
    };
  }

  async requestEnableTwoFactor(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const otp = this.generateOtp();
    user.twoFactorOtpCode = otp;
    user.twoFactorOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`[Enable 2FA OTP for ${user.email}]: ${otp}`);
    return {
      message: '2-step verification OTP sent. Verify it to enable 2FA.',
      otp,
    };
  }

  async confirmEnableTwoFactor(userId: string, otp: string) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (
      !user.twoFactorOtpCode ||
      user.twoFactorOtpCode !== String(otp).trim() ||
      !user.twoFactorOtpExpiresAt ||
      new Date(user.twoFactorOtpExpiresAt).getTime() < Date.now()
    ) {
      throw new Error('Invalid or expired 2FA OTP');
    }

    user.twoFactorEnabled = true;
    user.twoFactorOtpCode = null;
    user.twoFactorOtpExpiresAt = null;
    await user.save();

    return {
      message: '2-step verification enabled successfully',
      twoFactorEnabled: true,
    };
  }

  async confirmLoginTwoFactor(email: string, otp: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: normalizedEmail });
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.twoFactorEnabled) {
      throw new Error('2-step verification is not enabled for this account');
    }

    if (
      !user.twoFactorOtpCode ||
      user.twoFactorOtpCode !== String(otp).trim() ||
      !user.twoFactorOtpExpiresAt ||
      new Date(user.twoFactorOtpExpiresAt).getTime() < Date.now()
    ) {
      throw new Error('Invalid or expired 2FA OTP');
    }

    user.twoFactorOtpCode = null;
    user.twoFactorOtpExpiresAt = null;
    await user.save();

    const token = this.generateToken(user);
    return {
      message: 'Login confirmed successfully',
      token,
      user: {
        id: user._id,
        name: user.name || user.username,
        email: user.email,
        isVerified: user.isVerified,
        twoFactorEnabled: true,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      throw new Error('User not found');
    }

    const otp = this.generateOtp();
    user.resetOtpCode = otp;
    user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`[Reset Password OTP for ${user.email}]: ${otp}`);
    return { message: 'Password reset OTP sent', otp };
  }

  async resetPassword(email: string, otp: string, newPassword: string) {
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      throw new Error('User not found');
    }

    if (
      !user.resetOtpCode ||
      user.resetOtpCode !== String(otp).trim() ||
      !user.resetOtpExpiresAt ||
      new Date(user.resetOtpExpiresAt).getTime() < Date.now()
    ) {
      throw new Error('Invalid or expired reset OTP');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOtpCode = null;
    user.resetOtpExpiresAt = null;
    await user.save();

    return { message: 'Password reset successfully' };
  }

  async googleAuth(data: { email: string; name?: string; googleId?: string }) {
    if (!data.email) {
      throw new Error('Email is required for Google login');
    }

    const normalizedEmail = data.email.toLowerCase().trim();
    const displayName = data.name || normalizedEmail.split('@')[0];
    let user = await UserModel.findOne({ email: normalizedEmail });

    if (!user) {
      user = await UserModel.create({
        name: displayName,
        username: displayName,
        email: normalizedEmail,
        googleId: data.googleId || `google_${crypto.randomUUID()}`,
        isVerified: true,
      });
    } else {
      if (!user.name) user.name = displayName;
      if (!user.username) user.username = displayName;
      if (data.googleId && !user.googleId) {
        user.googleId = data.googleId;
      }
      user.isVerified = true;
      await user.save();
    }

    const token = this.generateToken(user);
    return {
      message: 'Google authentication successful',
      token,
      user: {
        id: user._id,
        name: user.name || user.username,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  async revokeToken(token: string) {
    const decoded = jwt.decode(token) as { exp?: number } | null;
    const expiresAt = decoded?.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 24 * 60 * 60 * 1000);

    await RevokedTokenModel.updateOne(
      { token },
      { $setOnInsert: { token, expiresAt } },
      { upsert: true }
    );

    return { message: 'Token revoked successfully' };
  }

  async getProfile(userId: string) {
    const user = await UserModel.findById(userId).select(
      '-password -otpCode -resetOtpCode -twoFactorOtpCode -twoFactorCode'
    );
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async toggleFollow(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) {
      throw new Error('You cannot follow yourself');
    }

    const currentUser = await UserModel.findById(currentUserId);
    const targetUser = await UserModel.findById(targetUserId);
    if (!currentUser || !targetUser) {
      throw new Error('User not found');
    }

    const currentFollowing = currentUser.following || [];
    const targetFollowers = targetUser.followers || [];

    const isFollowing = currentFollowing.some(
      (id: mongoose.Types.ObjectId) => id.toString() === targetUserId
    );

    if (isFollowing) {
      currentUser.following = currentFollowing.filter(
        (id: mongoose.Types.ObjectId) => id.toString() !== targetUserId
      );
      targetUser.followers = targetFollowers.filter(
        (id: mongoose.Types.ObjectId) => id.toString() !== currentUserId
      );
      await currentUser.save();
      await targetUser.save();
      return { message: 'Unfollowed user' };
    } else {
      currentFollowing.push(targetUser._id);
      targetFollowers.push(currentUser._id);
      currentUser.following = currentFollowing;
      targetUser.followers = targetFollowers;
      await currentUser.save();
      await targetUser.save();
      return { message: 'Followed user' };
    }
  }
}