// Options:
// 1. "http://192.168.235.69:3000/api" - For physical devices (ensure firewall allows port 3000)
// 2. "http://10.0.2.2:3000/api" - For Android Emulator
// 3. "http://localhost:3000/api" - For iOS Simulator

// Trying Android Emulator specific address (Network > 10.0.2.2 is host loopback)
export const API_BASE_URL = "https://pennylogbd.netlify.app/api";

export const API_ENDPOINTS = {
  EXPENSES: "/expenses",
  SYNC: "/expenses/sync",
  SETTINGS: "/settings",
  APP_UPDATE: "/app-update",
};

export const USER_ID = "default_user"; // Can be enhanced with auth later
