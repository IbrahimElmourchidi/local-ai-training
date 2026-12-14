# reader_app: the tutorial sites offline on Android

A small Flutter app that bundles every site in `../sites/` and shows it in a
WebView, so you can read and take notes on a phone or tablet without
internet (N-010, decision D-017).

## Build the APK

```bash
cd reader_app
tool/build_apk.sh /home/hema/fvm/versions/3.50.1/bin/flutter   # or just: tool/build_apk.sh
```

The script copies `../sites/` into `android/app/src/main/assets/sites/`,
builds a release APK and puts it at `dist/localai-tutorials.apk`. Both the
copy and `dist/` are generated, so they aren't committed. Run the script
again after the sites change.

## Install

Copy `dist/localai-tutorials.apk` to the tablet and open it, allowing
"install unknown apps" for the file manager. Or use `adb install -r
dist/localai-tutorials.apk`.

- **Updating:** install the new APK over the old one. Notes and progress are
  kept. This only works with an APK signed by the same key: the build uses
  this machine's debug key (`~/.android/debug.keystore`).
- **Uninstalling deletes your notes.** Export them first.

## Notes on the tablet

- Long-press text to select it, then tap **✎ Note**. Or tap the pencil in
  the top bar.
- **Copy for chat** puts the notes on the clipboard. **Share…** opens
  Android's share sheet, so you can send them to yourself by e-mail, Drive or
  a chat app. Then paste them into chat, or save them in `feedback/inbox/`.
- The app reopens on the page you were reading. Android's back button goes
  back through the pages.

## How it works

- `lib/main.dart`: the WebView loads `file:///android_asset/sites/index.html`.
  Pages in the bundle open in the app; web links open in the browser.
- The sites' notes panel (`shared/core.js`) checks for the JavaScript channel
  `LtaiApp`. When it exists, copy and share go through the app:
  `{type: "copy"|"share", text, name}`.
- Debug builds allow WebView debugging. Run `adb forward tcp:9333
  localabstract:webview_devtools_remote_<pid>`, then use any CDP client or
  `chrome://inspect`.
- The release APK asks for no network permission.
