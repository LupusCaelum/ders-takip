# Ders Takip

Kişisel dil dersleri için öğrenci takibi ve fatura yönetimi. Tek kullanıcılı, sadece yerel bilgisayarda çalışan bir web uygulaması.

## Özellikler

- **Giriş** — tek şifreyle oturum açma (`.env` → `NUXT_ADMIN_PASSWORD`)
- **Öğrenci yönetimi** — ekleme, düzenleme, silme, seviye/iletişim/not bilgileri
- **Ders (oturum) takibi** — öğrenci başına ders tarihi, konu, süre, ödev
- **Faturalar** — otomatik numaralama (`INV-YIL-SIRA`), kalem bazlı satırlar, Türkçe destekli **PDF** çıktısı, ödendi/bekliyor durumu
- **Panel** — aktif öğrenci, bugünkü dersler, bekleyen fatura tutarı özetleri
- **Yedekleme** — `yedekle.sh` ile zaman damgalı veritabanı yedekleri

## Teknoloji

- [Nuxt 4](https://nuxt.com) + Vue 3
- [Nuxt UI v4](https://ui.nuxt.com) + Tailwind CSS v4
- SQLite ([better-sqlite3](https://github.com/WiseLibs/better-sqlite3) + [Drizzle ORM](https://orm.drizzle.team))
- [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils)
- [PDFKit](https://pdfkit.org) (PDF üretimi)

## Kurulum

```bash
pnpm install
```

`.env` dosyası oluştur (`.env.example` içindeki anahtarlar):

```env
NUXT_SESSION_PASSWORD=32+ karakter uzunluğunda rastgele anahtar
NUXT_ADMIN_PASSWORD=oturum açma şifren
```

Veritabanı şemasını oluştur ve çalıştır:

```bash
pnpm drizzle-kit push
pnpm dev
```

`http://localhost:3000` üzerinden uygulamaya erişebilirsin.

## Kullanım

1. Şifreyle giriş yap.
2. **Öğrenciler** — yeni öğrenci ekle, detaya gir, ders kaydı ekle.
3. **Faturalar** — öğrenci seç, kalemleri gir, "Faturayı Kes".
4. Faturadan PDF'i indir; ödeme alınca "Ödendi" işaretle.

## Yedekleme

```bash
./yedekle.sh
```

`data/yedekler/` altına zaman damgalı kopya alır, son 20 yedeği saklar. Veritabanı (`data/`) git'e dahil edilmez.

## Yol Haritası (Roadmap)

- **Faz 3 — Sınav Modülü** (planlandı, sunucu tarafında)
  - Öğrenci başına deneme sınavı sonuçları (puan, tarih, ders notları)
  - Sınav karne/raporunun **Word (.docx) çıktısı**
  - Sonuçlara göre seviye önerisi
- **Faz 4** (fikir aşaması)
  - Ders geçmişi üzerinden basit istatistikler (aylık ders sayısı, gelir grafiği)
  - Öğrenciye ödev takibi ve not paylaşımı

## Notlar

- PDF'te Türkçe karakterler için `assets/fonts/` altına DejaVu fontları gömülüdür (özgür lisans).
