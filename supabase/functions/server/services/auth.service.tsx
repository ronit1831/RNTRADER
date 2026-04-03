import { sign } from "npm:@tsndr/cloudflare-worker-jwt";
import * as kv from "../kv_store.tsx";
import { config, dbKeys } from "../config/constants.tsx";
import { emailService } from "./email.service.tsx";

interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface Session {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

class AuthService {
  // Hash password using Web Crypto API
  private async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // Verify password
  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    const hashedInput = await this.hashPassword(password);
    return hashedInput === hash;
  }

  // Generate unique ID
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  }

  // Create JWT token
  private async createToken(userId: string, email: string, role: string, sessionId: string): Promise<string> {
    const payload = {
      userId,
      email,
      role,
      sessionId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60), // 7 days
    };

    return await sign(payload, config.jwtSecret);
  }

  // Register new user
  async register(email: string, password: string, name: string, role: string = "user"): Promise<{ user: Omit<User, "password">; token: string } | { error: string }> {
    try {
      // Check if user already exists
      const existingUsers = await kv.getByPrefix(dbKeys.users);
      const userExists = existingUsers.some(item => item.value.email === email);

      if (userExists) {
        return { error: "User with this email already exists" };
      }

      // Create user
      const userId = this.generateId();
      const hashedPassword = await this.hashPassword(password);
      
      const user: User = {
        id: userId,
        email,
        password: hashedPassword,
        name,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`${dbKeys.users}${userId}`, user);

      // Create session
      const sessionId = this.generateId();
      const session: Session = {
        id: sessionId,
        userId,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      await kv.set(`${dbKeys.sessions}${sessionId}`, session);

      // Generate token
      const token = await this.createToken(userId, email, role, sessionId);

      // Send welcome email (async, don't wait)
      emailService.sendWelcomeEmail(email, name).catch(err => 
        console.error("Failed to send welcome email", err)
      );

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return { user: userWithoutPassword, token };
    } catch (error) {
      return { error: "Registration failed" };
    }
  }

  // Login user
  async login(email: string, password: string): Promise<{ user: Omit<User, "password">; token: string } | { error: string }> {
    try {
      // Find user by email
      const allUsers = await kv.getByPrefix(dbKeys.users);
      const userItem = allUsers.find(item => item.value.email === email);

      if (!userItem) {
        return { error: "Invalid credentials" };
      }

      const user = userItem.value as User;

      // Verify password
      const isValid = await this.verifyPassword(password, user.password);

      if (!isValid) {
        return { error: "Invalid credentials" };
      }

      // Create session
      const sessionId = this.generateId();
      const session: Session = {
        id: sessionId,
        userId: user.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };

      await kv.set(`${dbKeys.sessions}${sessionId}`, session);

      // Generate token
      const token = await this.createToken(user.id, user.email, user.role, sessionId);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return { user: userWithoutPassword, token };
    } catch (error) {
      return { error: "Login failed" };
    }
  }

  // Logout user
  async logout(sessionId: string): Promise<boolean> {
    try {
      await kv.del(`${dbKeys.sessions}${sessionId}`);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get user by ID
  async getUserById(userId: string): Promise<Omit<User, "password"> | null> {
    try {
      const user = await kv.get(`${dbKeys.users}${userId}`);
      if (!user) return null;

      const { password: _, ...userWithoutPassword } = user as User;
      return userWithoutPassword;
    } catch (error) {
      return null;
    }
  }

  // Update user
  async updateUser(userId: string, updates: Partial<Omit<User, "id" | "password" | "createdAt">>): Promise<Omit<User, "password"> | { error: string }> {
    try {
      const user = await kv.get(`${dbKeys.users}${userId}`);
      if (!user) {
        return { error: "User not found" };
      }

      const updatedUser = {
        ...user,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await kv.set(`${dbKeys.users}${userId}`, updatedUser);

      const { password: _, ...userWithoutPassword } = updatedUser as User;
      return userWithoutPassword;
    } catch (error) {
      return { error: "Update failed" };
    }
  }
}

export const authService = new AuthService();