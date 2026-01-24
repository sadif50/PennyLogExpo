# App Update System

This document explains how to manage app updates for PennyLog.

## Overview

The app update system allows you to notify users when a new version of the app is available. When users launch the app, it checks the server for the latest version and displays a notification if an update is available.

## How It Works

1. **Database Table**: The `app_updates` table stores version information
2. **Backend API**: The `/api/app-update` endpoint serves the latest version info
3. **Frontend Component**: The `UpdateChecker` component checks for updates on app startup

## Adding a New Update

To notify users about a new app version, you need to add a record to the database. You can do this using a database client or by making an API call.

### Method 1: Using Database Client (Recommended for manual updates)

Connect to your PostgreSQL database and run:

```sql
INSERT INTO app_updates (version, download_link, release_notes)
VALUES ('1.0.2', 'https://example.com/pennylog-v1.0.2.apk', 'Bug fixes and performance improvements')
ON CONFLICT (version) DO UPDATE SET
  download_link = EXCLUDED.download_link,
  release_notes = EXCLUDED.release_notes;
```

### Method 2: Using API (Requires authentication)

Make a POST request to the backend:

```bash
curl -X POST https://pennylogbd.netlify.app/api/app-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "version": "1.0.2",
    "downloadLink": "https://example.com/pennylog-v1.0.2.apk",
    "releaseNotes": "Bug fixes and performance improvements"
  }'
```

## Database Schema

```sql
CREATE TABLE IF NOT EXISTS app_updates (
  id SERIAL PRIMARY KEY,
  version VARCHAR(50) NOT NULL UNIQUE,
  download_link TEXT NOT NULL,
  release_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Version Comparison

The system compares version numbers using semantic versioning (e.g., `1.0.1` vs `1.0.2`). It will show an update notification if the server version is greater than the current app version.

## Current App Version

The current app version is defined in [app.json](../app.json):

```json
{
  "expo": {
    "version": "1.0.1"
  }
}
```

When you release a new version of the app:
1. Update the `version` field in `app.json`
2. Build and distribute the new app
3. Add the update information to the database (so older versions get notified)

## Testing

To test the update notification:

1. Add a test update to the database with version `1.0.2` (or higher than your current version)
2. Launch the app
3. You should see an update notification dialog

## Files Modified

### Backend
- [PennyLogBackend/db.js](../PennyLogBackend/db.js) - Added `app_updates` table
- [PennyLogBackend/server.js](../PennyLogBackend/server.js) - Added `/api/app-update` endpoints

### Frontend
- [src/utils/apiConfig.ts](../src/utils/apiConfig.ts) - Added `APP_UPDATE` endpoint
- [src/services/apiService.ts](../src/services/apiService.ts) - Added `checkForUpdates()` method
- [src/components/UpdateChecker.tsx](../src/components/UpdateChecker.tsx) - New component that checks for updates
- [app/_layout.tsx](../app/_layout.tsx) - Integrated `UpdateChecker` component

## Notes

- The update check happens once when the app starts
- Users can dismiss the notification and continue using the current version
- The download link should point to a publicly accessible APK file (for Android) or App Store link (for iOS)
- Make sure to deploy the backend changes before adding update records
