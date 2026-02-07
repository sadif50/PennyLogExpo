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

    console.log(
      "[SignUp] Response status:",
      response.status,
      "ok:",
      response.ok,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to sign up");
    }

    const data = await response.json();
    console.log("[SignUp] Received data:", {
      hasAccessToken: !!data.accessToken,
      hasToken: !!data.token,
      hasAccessTokenUnderscore: !!data.access_token,
      hasUser: !!data.user,
      dataKeys: Object.keys(data),
    });

    // Handle multiple token field name formats
    let accessToken = data.accessToken || data.token || data.access_token;
    let refreshToken = data.refreshToken || data.refresh_token;

    // If no separate refresh token, use the same token for both
    if (!refreshToken && accessToken) {
      refreshToken = accessToken;
    }

    if (!accessToken) {
      console.error(
        "[SignUp] No token found in response. Full data:",
        JSON.stringify(data),
      );
      throw new Error("Server returned invalid authentication response");
    }

    console.log("[SignUp] Tokens extracted successfully");
    await this.saveTokens(accessToken, refreshToken);
    await this.saveUser(data.user);
    return {
      accessToken,
      refreshToken: refreshToken || accessToken,
      user: data.user,
    };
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

    console.log(
      "[SignIn] Response status:",
      response.status,
      "ok:",
      response.ok,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to sign in");
    }

    const data = await response.json();
    console.log("[SignIn] Received data:", {
      hasAccessToken: !!data.accessToken,
      hasToken: !!data.token,
      hasAccessTokenUnderscore: !!data.access_token,
      hasUser: !!data.user,
      dataKeys: Object.keys(data),
    });

    // Handle multiple token field name formats
    let accessToken = data.accessToken || data.token || data.access_token;
    let refreshToken = data.refreshToken || data.refresh_token;

    // If no separate refresh token, use the same token for both
    if (!refreshToken && accessToken) {
      refreshToken = accessToken;
    }

    if (!accessToken) {
      console.error(
        "[SignIn] No token found in response. Full data:",
        JSON.stringify(data),
      );
      throw new Error("Server returned invalid authentication response");
    }

    console.log("[SignIn] Tokens extracted successfully");
    await this.saveTokens(accessToken, refreshToken);
    await this.saveUser(data.user);
    return {
      accessToken,
      refreshToken: refreshToken || accessToken,
      user: data.user,
    };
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

      // Handle multiple token field name formats
      let newAccessToken = data.accessToken || data.token || data.access_token;
      let newRefreshToken = data.refreshToken || data.refresh_token;

      // If no separate refresh token, use the same token for both
      if (!newRefreshToken && newAccessToken) {
        newRefreshToken = newAccessToken;
      }

      if (!newAccessToken) {
        await this.removeToken();
        throw new Error("Server returned invalid refresh response");
      }

      await this.saveTokens(newAccessToken, newRefreshToken);
      return newAccessToken;
    } catch (error) {
      // On any refresh error, clear tokens and sign out
      await this.removeToken();
      throw error;
    }
  }

  // Save both tokens to storage
  static async saveTokens(
    accessToken: string | null | undefined,
    refreshToken: string | null | undefined,
  ): Promise<void> {
    if (!accessToken) {
      throw new Error("Cannot save null or undefined access token");
    }
    // If refresh token is not provided, use access token as fallback
    const tokenToSave = refreshToken || accessToken;
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, tokenToSave);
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
