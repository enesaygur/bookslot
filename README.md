# BookSlot

![CI](https://github.com/enesaygur/bookslot/actions/workflows/ci.yml/badge.svg)

Küçük işletmeler (berber, klinik, güzellik salonu) için online randevu SaaS'ı. Müşteri işletmenin adresinden (`/b/isletme-adi`) hizmet, gün ve saat seçip randevu alır; işletme sahibi ve personeli panelden günün programını, hizmetleri, çalışma saatlerini ve izinleri yönetir.

**Canlı demo:** https://bookslot-hazel.vercel.app
**API:** https://bookslot-api-19v4.onrender.com/health

> **Demo hesapları** (hepsinin şifresi `Demo-2026-bookslot`):
>
> - İşletme sahibi: `demo.sahip@example.com`
> - Personel: `demo.personel@example.com`
> - Müşteri sayfası: https://bookslot-hazel.vercel.app/b/demo-berber
>
> Bu hesaplar herkese açıktır ve veriler zaman zaman sıfırlanır. Gerçek bilgi girme.
> Ödemeler **iyzico sandbox** ile çalışır, gerçek para çekilmez.
> Sınırlamalar için aşağıdaki [Bilinen sınırlamalar](#bilinen-sınırlamalar) bölümüne bak. Özellikle: ücretsiz barındırma yüzünden ilk istek yaklaşık bir dakika sürebilir.

## Özellikler

**Müşteri tarafı (giriş gerektirmez)**

- Hizmet, personel, gün ve saat seçimi; telefonda alttan sabit özet çubuğu
- Aynı saati aynı anda iki kişi seçerse ikincisi sakin bir mesajla yeni saat seçer
- Depozitolu hizmetlerde iyzico ödeme sayfasına yönlendirme (15 dakikalık saat tutma)
- E-postadaki gizli bağlantıyla randevuyu iptal etme ve yeni saate taşıma

**İşletme paneli**

- Günün zaman çizgisi, personele göre filtre, randevu detayı ve iptal
- Hizmet yönetimi (süre, fiyat, depozito, pasife alma)
- Haftalık çalışma saatleri (öğle arası dahil birden çok aralık) ve izin günleri
- İzin eklerken çakışan randevular için uyarı (otomatik iptal yok, karar işletmede)
- Sahip (OWNER) ve personel (STAFF) rolleri, personel daveti

**Altyapı**

- E-posta doğrulama, onay/hatırlatma/iptal e-postaları (Resend), kuyrukta yeniden deneme
- 24 saat önce hatırlatma, süresi dolan ödeme tutmalarını serbest bırakma, süresi geçmiş kayıtların temizliği

## Mimari

```
Tarayıcı
   │
   ▼
Vercel ── statik React uygulaması
   │      └─ /api/*  →  Render'a yönlendirilir (rewrite)
   ▼
Render ── tek servis: Express API  +  BullMQ worker
   │
   ├─ Neon           PostgreSQL (Prisma)
   ├─ Redis Cloud    BullMQ kuyrukları
   ├─ Resend         e-posta
   └─ iyzico         ödeme (sandbox)  ──►  /payments/iyzico/callback
```

Tarayıcı API'ye doğrudan değil, aynı sitenin `/api` yolundan gider. Böylece oturum yenileme çerezi "birinci taraf" sayılır ve Safari gibi tarayıcılar engellemez. (Alan adı olmayan kurulumlar için seçilen çözüm.)

## Teknoloji

| Katman        | Seçimler                                                                  |
| ------------- | ------------------------------------------------------------------------- |
| Backend       | Node 24, Express 5, TypeScript, Prisma 5, PostgreSQL, Zod                 |
| Auth          | bcryptjs, JWT (access), httpOnly cookie ile refresh token                 |
| Zaman         | Luxon (saat dilimi hesapları)                                             |
| Arka plan     | BullMQ + Redis (ioredis)                                                  |
| Dış servisler | Resend (e-posta), iyzico (ödeme)                                          |
| Frontend      | Vite, React, TypeScript, Tailwind v4, React Router, TanStack Query, Axios |
| Test / CI     | Jest, Supertest, GitHub Actions (Postgres servisiyle)                     |

## Tasarım kararları

**Çift rezervasyon engelleme.** Uygulama önce çakışmayı kontrol eder, ama asıl güvence veritabanındadır: `btree_gist` ile `tsrange` üzerinde exclusion constraint (`appointment_no_overlap`, iptal edilenler hariç). Kontrol-sonra-yaz deseni iki eşzamanlı istekte yarış yaratır, kural veritabanında olunca yarışı veritabanı çözer. Yarış testi: 5 eşzamanlı istek `[201, 409, 409, 409, 409]` döner.

**Zaman.** Tüm anlar UTC saklanır, işletmenin IANA saat dilimiyle (Luxon) çevrilir. Çalışma saatleri günün dakikası olarak, izinler saat içermeyen takvim günü olarak tutulur. Yerel saat hesabı sunucuda yapılır, istemciye hazır `localStart/localEnd` gider.

**Para.** Fiyatlar tam sayı kuruş. Ondalık hata yok, çeviri yalnızca ekranda.

**Oturum.** Kısa ömürlü access token (15 dk, bellekte) + dönen (rotation) refresh token (httpOnly cookie). Eski bir refresh token tekrar kullanılırsa tüm token ailesi iptal edilir (reuse detection). Giriş yanıtları kullanıcı var/yok bilgisini sızdırmaz, zamanlama farkı sahte hash ile dengelenir.

**Tek kullanımlık bağlantılar.** E-posta doğrulama ve randevu yönetim token'ları yalnızca SHA-256 özetiyle saklanır. Yönetim token'ı URL'de değil `X-Manage-Token` başlığında gider (günlüklere ve geçmişe düşmez); yönlendirme sızıntısına karşı `referrer` politikası `same-origin`.

**Çok kiracılık (tenant izolasyonu).** Her sorgu işletme kimliğiyle sınırlanır; bir kaynağın kimliğini bilmek tek başına yetki sayılmaz (IDOR'a karşı). Rol kontrolü `requireRole` ara katmanıyla yapılır ve testlerle doğrulanır.

**Ödeme.** Sonuç yalnızca iyzico'dan sunucu tarafında sorgulanarak doğrulanır (tutar ve eşleşme kontrolüyle). Durum geçişleri atomiktir (`PENDING → PAID`, `PENDING_PAYMENT → CONFIRMED`). Süresi dolduktan sonra gelen ödeme `PAID_AFTER_CANCELLATION` olarak kaydedilir ve elle iade edilir. Sonuç sayfası yalnızca bilgilendirir, adres çubuğundaki `status` değeri hiçbir şeyi onaylamaz.

**Dayanıklılık.** E-posta hataları randevuyu bozmaz (hata yutulur, kuyrukta üstel bekleme ile yeniden denenir). İptal idempotenttir. Hız sınırlayıcılar uç noktaya göre ayrıdır (giriş, kayıt, herkese açık okuma/yazma, yönetim).

## Yerelde çalıştırma

Gereksinimler: Node 24, PostgreSQL 18, (isteğe bağlı) Redis. Redis yoksa e-postalar kuyruğa girmeden doğrudan gönderilir.

```bash
git clone https://github.com/enesaygur/bookslot.git
cd bookslot
npm install
cp .env.example .env        # değerleri doldur
npx prisma migrate deploy
npm run dev                 # API  → http://localhost:3000
npm run worker              # arka plan işleri (ayrı terminal)
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm run dev                 # http://localhost:5173
```

Testler (ayrı bir `bookslot_test` veritabanı ve `.env.test` gerekir):

```bash
npm test
```

### Ortam değişkenleri (API)

| Değişken                                                 | Açıklama                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `DATABASE_URL`                                           | PostgreSQL bağlantı adresi                                                     |
| `JWT_ACCESS_SECRET`                                      | En az 32 karakter                                                              |
| `FRONTEND_URL`                                           | E-posta bağlantıları ve ödeme dönüşü için (varsayılan `http://localhost:5173`) |
| `API_PUBLIC_URL`                                         | iyzico callback adresi için (varsayılan `http://localhost:3000`)               |
| `CORS_ORIGINS`                                           | Ek izinli kaynaklar (virgülle)                                                 |
| `REDIS_URL`                                              | Kuyruk için, yoksa kuyruk devre dışı                                           |
| `QUEUE_PREFIX`                                           | Kuyruk anahtar öneki (ortamları ayırmak için)                                  |
| `RESEND_API_KEY`, `EMAIL_FROM`                           | E-posta; anahtar yoksa konsola yazılır                                         |
| `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` | Ödeme (varsayılan sandbox)                                                     |
| `TRUST_PROXY_HOPS`                                       | İstemci ile API arasındaki güvenilir proxy sayısı                              |
| `REFRESH_COOKIE_PATH`                                    | Yenileme çerezinin yolu (proxy arkasında `/api/auth`)                          |

Canlıda API için başlatma komutu: `node dist/worker.js & node dist/index.js` (yerelde `npm run dev` ve `npm run worker` ayrı çalışır).

## Klasör yapısı

```
src/
  routes/ controllers/ schemas/   HTTP katmanı ve Zod doğrulaması
  services/                       iş mantığı (randevu, ödeme, e-posta, kuyruk...)
  middleware/ errors/ config/     yetki, hata yönetimi, ortam doğrulaması
  lib/                            prisma, redis, saat dilimi, e-posta istemcisi
  __tests__/                      21 test dosyası, 50 test
prisma/                           şema ve migration'lar
frontend/src/
  api/ auth/ lib/                 veri kancaları, oturum, yardımcılar
  components/                     tasarım sistemi (Button, Sheet, Timeline...)
  pages/                          panel, rezervasyon, yönetim, ödeme dönüşü
```

## Bilinen sınırlamalar

Bilerek verilmiş ödünler ve henüz yapılmamış işler:

- **Ücretsiz barındırma uyur.** Render ücretsiz servisi 15 dakika istek almazsa uyur; sonraki ilk istek yaklaşık bir dakika sürebilir. Worker API ile aynı serviste çalıştığı için uyku sırasında hatırlatmalar ve süresi dolan ödeme tutmalarının serbest bırakılması da durur, uyanınca devam eder. Gerçek kullanımda ayrı bir ücretli worker servisi gerekir.
- **E-postalar yalnızca hesap sahibine gider.** Kendi alan adım Resend'de doğrulanmadığı için canlıda e-postalar sadece Resend hesabının adresine ulaşır. Alan adı doğrulanınca kısıt kalkar.
- **Ödeme sandbox.** iyzico canlı geçişi için gerçek kimlik/adres alanları ve işletmeye özel anahtarlar gerekir (şimdi yer tutucu değerler kullanılıyor). İade (ör. geç gelen ödeme) elle yapılır.
- **Hız sınırı sayaçları bellekte.** Tek sunucu örneği için yeterli, birden çok örnekte paylaşımlı depo (Redis) gerekir.
- **Saat değiştirirken kendi saati dolu görünür.** Herkese açık müsaitlik randevunun kendi mevcut saatini dolu sayar; ona çok yakın bir saate kaydırma seçeneği çıkmaz.
- **Panel tek işletme gösterir.** Bir kullanıcının birden çok işletmesi olsa da panel ilkini açar.
- **Hukuki metinler yok.** KVKK aydınlatma metni, veri saklama süresi politikası ve hesap silme akışı yok.
- **Kapsam dışı (bilerek):** 2FA, SMS, takvim senkronu (Google Calendar), çoklu şube, tekrarlayan randevu, otomatik iade, hizmete özel personel atama.

## Yolda öğrenilenler

- **Alan adı yazım hatası:** API'de bir alan `dayofWeek` döndürüyordu, arayüz `dayOfWeek` bekliyordu. TypeScript ağdan gelen JSON'u denetleyemez; hata yalnızca çalışırken patladı. Çözüm: cevap şeklini test etmek.
- **`[object Promise]`:** `async` olmaması gereken bir fonksiyon e-posta HTML'ine gömüldü; şablon dizgeleri her tipi kabul ettiği için derleyici susmuştu ve testler yalnızca düz metni kontrol ediyordu.
- **Proxy sayısı:** Araya Vercel girince `trust proxy` değeri değişmezse herkes tek IP görünür ve hız sınırı toplu işler. Değer ortam değişkenine çevrildi.
