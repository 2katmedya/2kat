# Pulse Arena Mobile Prototype

Bu repo, doğrudan kopya olmadan mobil oyun modu için sıfırdan yazılmış bir web prototipidir.

## Özellikler
- Tam ekran mobil uyumlu tek sayfa oyun akışı
- Hedef vurma mini oyun modu
- Seviye/XP ve skor sistemi
- Günlük görevler ve ödüller
- Mağaza (coin/elmas ile satın alma)
- Gerçek ödeme için "demo" premium paket akışı (backend entegrasyonuna hazır)
- PWA desteği (manifest + service worker)

## Çalıştırma
```bash
python3 -m http.server 8080
```
Ardından tarayıcıda `http://localhost:8080` açın.

## Not
Gerçek para ile satın alma için backend tarafında ödeme sağlayıcısı (Stripe/iyzico vb.) ve güvenli doğrulama endpointleri eklenmelidir.
