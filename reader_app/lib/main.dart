// Offline reader for the localAI tutorial sites (N-010, D-017).
//
// The sites are plain HTML/CSS/JS that already work from file://, so the app
// only bundles them (tool/sync_sites.sh copies ../sites into the Android
// assets) and shows them in a WebView:
//   file:///android_asset/sites/index.html
// Notes and progress live in the WebView's localStorage, on the device.
// The sites' notes panel talks to the app through one JavaScript channel,
// LtaiApp, to open the system share sheet ("Share…" replaces "Download .md").
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

const _home = 'file:///android_asset/sites/index.html';
const _sitesPrefix = 'file:///android_asset/sites/';
const _lastPageKey = 'lastPage';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Lets `chrome://inspect` (or a CDP script over adb) look inside the
  // WebView in debug builds; release builds stay closed.
  if (kDebugMode) AndroidWebViewController.enableDebugging(true);
  runApp(const ReaderApp());
}

class ReaderApp extends StatelessWidget {
  const ReaderApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'localAI Tutorials',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: const Color(0xFF2EC4B6), useMaterial3: true),
      darkTheme: ThemeData(
        colorSchemeSeed: const Color(0xFF2EC4B6),
        brightness: Brightness.dark,
        useMaterial3: true,
      ),
      home: const ReaderPage(),
    );
  }
}

class ReaderPage extends StatefulWidget {
  const ReaderPage({super.key});

  @override
  State<ReaderPage> createState() => _ReaderPageState();
}

class _ReaderPageState extends State<ReaderPage> {
  late final WebViewController _controller;
  SharedPreferences? _prefs;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..addJavaScriptChannel('LtaiApp', onMessageReceived: _onMessage)
      ..setNavigationDelegate(NavigationDelegate(
        onNavigationRequest: _onNavigation,
        onPageStarted: (_) => setState(() => _loading = true),
        onPageFinished: _onPageFinished,
      ));
    _open();
  }

  /// Opens the page the reader was on last time, or the hub.
  Future<void> _open() async {
    _prefs = await SharedPreferences.getInstance();
    final last = _prefs!.getString(_lastPageKey);
    final start = last != null && last.startsWith(_sitesPrefix) ? last : _home;
    await _controller.loadRequest(Uri.parse(start));
  }

  void _onPageFinished(String url) {
    if (mounted) setState(() => _loading = false);
    if (url.startsWith(_sitesPrefix)) _prefs?.setString(_lastPageKey, url);
  }

  /// Pages inside the bundle open here; web links (docs, pub.dev …) open in
  /// the browser, when there is a connection.
  NavigationDecision _onNavigation(NavigationRequest request) {
    final uri = Uri.tryParse(request.url);
    if (uri == null || uri.scheme == 'file' || uri.scheme == 'about' || uri.scheme == 'data') {
      return NavigationDecision.navigate;
    }
    launchUrl(uri, mode: LaunchMode.externalApplication);
    return NavigationDecision.prevent;
  }

  /// Messages from the sites' notes panel (shared/core.js, NATIVE):
  /// {type: copy|share, text, name?}.
  Future<void> _onMessage(JavaScriptMessage message) async {
    final Object? data;
    try {
      data = jsonDecode(message.message);
    } on FormatException {
      return;
    }
    if (data is! Map || data['text'] is! String) return;
    final text = data['text'] as String;
    if (data['type'] == 'copy') {
      // A WebView may refuse clipboard writes (no focus); the app may not.
      await Clipboard.setData(ClipboardData(text: text));
    } else if (data['type'] == 'share') {
      await SharePlus.instance.share(ShareParams(
        text: text,
        subject: data['name'] as String?,
      ));
    }
  }

  /// Android back: go back in the WebView first, leave the app last.
  Future<void> _onBack() async {
    if (await _controller.canGoBack()) {
      await _controller.goBack();
    } else {
      await SystemNavigator.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _onBack();
      },
      child: Scaffold(
        body: SafeArea(
          child: Stack(
            children: [
              WebViewWidget(controller: _controller),
              if (_loading) const LinearProgressIndicator(minHeight: 2),
            ],
          ),
        ),
      ),
    );
  }
}
