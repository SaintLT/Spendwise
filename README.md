# Spendwise

**A private, offline-first personal finance tracker for Android.**

Spendwise helps you understand where your money goes, track M-Pesa activity, manage spending limits and review your finances over useful date ranges.

## Features

- **M-Pesa tracking:** Import supported M-Pesa SMS confirmations and avoid duplicate transactions.
- **Transaction management:** Search, review, edit and manually add income or expenses.
- **Spending limits:** Daily, weekly, monthly and category limits with clear on-track, warning and exceeded states.
- **Statistics:** Review yesterday, the last 7 days, the last 30 days, the current month or a custom date range.
- **Insights and charts:** Explore spending trends, category breakdowns, money in and money out.
- **Personalisation:** Choose an accent colour and light or dark appearance.
- **Savings goals:** Set targets and track contributions.
- **Backup:** Export and merge a local Spendwise backup.
- **App security:** PIN lock and biometric unlock on supported Android devices.

## Install and update

The recommended way to install and receive updates is [Obtainium](https://github.com/ImranR98/Obtainium).

1. Open Obtainium and choose **Add App**.
2. Enter this repository URL: `https://github.com/SaintLT/Spendwise`.
3. Add Spendwise and install the latest stable release.
4. Allow SMS access if you want Spendwise to import supported M-Pesa messages.

You can also get the latest `Spendwise.apk` from [GitHub Releases](https://github.com/SaintLT/Spendwise/releases/latest). Install updates over your existing app; do not uninstall the app or clear its storage if you want to keep local financial records.

## Privacy and data

- Financial records and app preferences are stored locally on your device.
- Spendwise reads SMS only after you grant permission and uses the sender preferences configured in the app.
- The current app does not provide cloud accounts or synchronisation.
- PIN protection is an access control, not encryption of the local database or device storage.
- Keep an exported backup somewhere safe. Restoring a backup merges records and skips duplicate transaction IDs.

## Development

**Stack:** Kotlin, Android WebView, HTML, CSS, JavaScript and Gradle.

- Application ID: `com.spendwise.app`
- Minimum Android version: Android 8.0 (API 26)
- Compile/target SDK: 34
- Java: 17
- Gradle: 8.7

Build the debug APK:

```bash
gradle assembleDebug
```

Validate the embedded JavaScript and parser tests:

```bash
node --test tests/*.test.js
```

The production APK is built and published by GitHub Actions. Release signing is handled by private repository Actions configuration; signing material must never be committed to this repository.

## Project structure

```
app/src/main/
  assets/spendwise.html              App interface and client-side logic
  java/com/spendwise/app/MainActivity.kt
                                     Android WebView host and SMS/biometric bridge
  AndroidManifest.xml                Android permissions and app configuration
tests/                               Automated JavaScript tests
.github/workflows/                   Build, release and validation workflows
```

Spendwise is an independent project and is not affiliated with Safaricom or M-PESA.
