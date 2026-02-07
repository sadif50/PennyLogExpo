import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AuthResponse,
  SignInRequest,
  SignUpRequest,
  User,
} from "../types/user";
import { API_BASE_URL } from "../utils/apiConfig";

const ACCESS_TOKEN_KEY = "@pennylog_access_token";
const REFRESH_TOKEN_KEY = "@pennylog_refresh_token";
const USER_KEY = "@pennylog_user_data";

export class AuthService {
  // Sign up new user
  static async signUp({
    email,
    password,
  }: SignUpRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to sign up");
    }

    const data = await response.json();
    await this.saveTokens(data.accessToken, data.refreshToken);
    await this.saveUser(data.user);
    return data;
  }

  // Sign in existing user
  static async signIn({
    email,
    password,
  }: SignInRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/signin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to sign in");
    }

    const data = await response.json();
    await this.saveTokens(data.accessToken, data.refreshToken);
    await this.saveUser(data.user);
    return data;
  }

  // Refresh access token
  static async refreshToken(): Promise<string> {
    try {
      const refreshToken = await this.getRefreshToken();
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        // Refresh failed, need to sign out
        await this.removeToken();
        throw new Error("Failed to refresh token");
      }

      const data = await response.json();
      await this.saveTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch (error) {
      // On any refresh error, clear tokens and sign out
      await this.removeToken();
      throw error;
    }
  }

  // Save both tokens to storage
  static async saveTokens(
    accessToken: string,
    refreshToken: string,
  ): Promise<void> {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  // Save token to storage (for backwards compatibility)
  static async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  }

  // Get access token from storage
  static async getToken(): Promise<string | null> {
    return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  }

  // Get refresh token from storage
  static async getRefreshToken(): Promise<string | null> {
    return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  }

  // Save user data to storage
  static async saveUser(user: User): Promise<void> {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  // Get user data from storage
  static async getUser(): Promise<User | null> {
    const userData = await AsyncStorage.getItem(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  // Remove token from storage (logout)
  static async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
    await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }
}
