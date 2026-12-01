<p align="center">
  <img src="public/logo-mark.svg" alt="" width="88" height="88">
</p>

<h1 align="center">Alfie Code</h1>

<p align="center">
  <strong>Your Claude Code sessions on your phone, in Turkish.</strong>
</p>

<p align="center">
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude%20Code-on%20your%20phone-d97757" alt="Claude Code on your phone"></a>
  <img src="https://img.shields.io/badge/platform-macOS%20%2B%20Android-007ACC" alt="Platform: macOS + Android">
  <img src="https://img.shields.io/badge/node-22%2B-339933?logo=node.js&logoColor=white" alt="Node 22+">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="License: AGPL-3.0"></a>
</p>

<details>
<summary><b>🇹🇷&nbsp; Türkçe</b> &nbsp;</summary>
<br>

Alfie, Mac'te çalışan Claude Code oturumlarınızı telefondan sürmenizi sağlar. Web arayüzü Mac'te çalışır, Android uygulaması ona bağlanır. Projeler, sohbetler, dosyalar, git ve terminal cebinizde, arayüz baştan sona Türkçe.

[CloudCLI UI](https://github.com/siteboon/claudecodeui) üzerine kurulu, değiştirilmiş bir sürümdür. Orijinal proje değildir.

## Ne ekler

- Capacitor tabanlı Android uygulaması: geri tuşu, bildirimler, paylaşım menüsü, bağlantı koptuğunda bekleme ekranı.
- Terminalde biten Claude turları için telefona bildirim.
- Mobil için yeniden tasarlanmış sohbet, kenar çubuğu, ayarlar ve paneller.
- Okunmamış sohbet işareti ve çalışan sohbet göstergesi.
- Yazı kutusunda bağlam doluluğu halkası, yüzde 80'de compact uyarısı.
- Seçilen mesajları görsel kart olarak paylaşma.
- Uygulama öne gelince bağlantının kendiliğinden yeniden kurulması.
- Türkçe arayüz.

## Kurulum

Mac'te Node.js 22+ ve giriş yapılmış [Claude Code](https://claude.com/claude-code) gerekir.

```bash
git clone https://github.com/hootbu/Alfie-Code.git
cd Alfie-Code
npm install
npm run build
npm run server
```

Arayüz `http://localhost:3001` adresinde açılır, mevcut oturumlar kendiliğinden bulunur. Geliştirme için `npm run dev`.

## Android uygulaması

Telefonun Mac'e HTTPS ile ulaşması gerekir, örneğin [Tailscale](https://tailscale.com):

```bash
tailscale serve --bg 3001
```

`mobile/capacitor.config.example.json` dosyasını `capacitor.config.json`, `mobile/www/config.example.js` dosyasını `config.js` olarak kopyalayıp ikisine de kendi adresinizi yazın. İkisi de git'e girmez. Sonra:

```bash
cd mobile
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
```

APK `mobile/android/app/build/outputs/apk/debug/` altına çıkar. Release imzası için `~/.android-keystores/keystore.properties` dosyası okunur.

## Lisans

AGPL-3.0-or-later. Bu proje CloudCLI UI (https://github.com/siteboon/claudecodeui) temel alınarak geliştirilmiştir, ek koşullar için [LICENSE](LICENSE) ve [NOTICE](NOTICE) dosyalarına bakın.

<hr>
</details>

Alfie lets you drive the Claude Code sessions on your Mac from your phone. The web UI runs on the Mac and the Android app connects to it. Projects, chats, files, git and the terminal, all in your pocket, with a fully Turkish interface.

It is a modified version of [CloudCLI UI](https://github.com/siteboon/claudecodeui), not the original project.

## What it adds

- A Capacitor-based Android app: back button, notifications, share sheet, and a waiting screen when the Mac is unreachable.
- Phone notifications when a Claude turn finishes in the terminal.
- Chat, sidebar, settings and panels redesigned for mobile.
- Unread chat markers and a running chat indicator.
- A context usage ring in the composer, with a compact warning at 80%.
- Sharing selected messages as image cards.
- Automatic reconnect when the app comes back to the foreground.
- Turkish interface.

## Install

You need Node.js 22+ and [Claude Code](https://claude.com/claude-code) signed in on your Mac.

```bash
git clone https://github.com/hootbu/Alfie-Code.git
cd Alfie-Code
npm install
npm run build
npm run server
```

Open `http://localhost:3001`. Your existing sessions are discovered automatically. For development, use `npm run dev`.

## Android app

Your phone has to reach the Mac over HTTPS, for example with [Tailscale](https://tailscale.com):

```bash
tailscale serve --bg 3001
```

Copy `mobile/capacitor.config.example.json` to `capacitor.config.json` and `mobile/www/config.example.js` to `config.js`, and put your own address in both. Neither is committed. Then:

```bash
cd mobile
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APK lands in `mobile/android/app/build/outputs/apk/debug/`. Release signing reads `~/.android-keystores/keystore.properties`.

## License

AGPL-3.0-or-later. This project is based on CloudCLI UI (https://github.com/siteboon/claudecodeui). See [LICENSE](LICENSE) and [NOTICE](NOTICE) for the additional terms.
