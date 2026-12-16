# PassportFit

English and Hebrew camera-first passport photo guide. The browser and Android app use the same files in web/. The issuing authority decides whether a photo is acceptable.

## Browser
Serve web/ over HTTPS for phone access. For local development run `python3 -m http.server 8080 --directory web` and open http://localhost:8080 on the same machine. A rear camera is required.

## Android
Open the repository root in Android Studio with JDK 17, Android SDK 36 and Gradle 8.11.1, or run `gradle :app:assembleDebug` with those prerequisites. Install app/build/outputs/apk/debug/app-debug.apk on Android 10 or newer with updated Android System WebView. Gradle packages web/ directly as assets.

The WebView serves only bundled assets. The app requests camera access and has no Internet permission. Government links open externally. Only an explicit save writes a JPEG to Downloads. Downloads remain until removed by the user. Leaving the Android app clears the review, so check links before taking the photo.

## Device QA
Check camera permission grant, denial and retry, rotation, focus, backgrounding, manual and steady capture, review and retake. Verify Hebrew layout, Downloads and opening the saved JPEG. Test US print dimensions at actual size. Israel bureau and UK code routes must keep the camera closed. Face detection depends on browser support. Framing and lighting hints require human review.
