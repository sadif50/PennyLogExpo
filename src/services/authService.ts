import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthResponse, SignInRequest, SignUpRequest } from "../types/user";
import { API_BASE_URL } from "../utils/apiConfig";

const TOKEN_KEY = "@pennylog_auth_token";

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
    return data;
  }

  // Save token to storage
  static async saveToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  // Get token from storage
  static async getToken(): Promise<string | null> {
    return AsyncStorage.getItem(TOKEN_KEY);
  }

  // Remove token from storage (logout)
  static async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }
}
