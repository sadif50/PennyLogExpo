import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AuthResponse,
  SignInRequest,
  SignUpRequest,
  User,
} from "../types/user";
import { API_BASE_URL } from "../utils/apiConfig";

const TOKEN_KEY = "@pennylog_auth_token";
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
    await this.saveToken(data.token);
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
    await this.saveToken(data.token);
    await this.saveUser(data.user);
    return data;
  }

  // Save token to storage
  static async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  // Save user data to storage
  static async saveUser(user: User): Promise<void> {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  // Get token from storage
  static async getToken(): Promise<string | null> {
    return AsyncStorage.getItem(TOKEN_KEY);
  }

  // Get user data from storage
  static async getUser(): Promise<User | null> {
    const userData = await AsyncStorage.getItem(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  // Remove token from storage (logout)
  static async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }
}
