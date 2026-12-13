import axios from "axios";

const messages: Record<string, string> = {
  EMAIL_TAKEN: "Bu e-posta adresi zaten kayıtlı.",
  INVALID_CREDENTIALS: "E-posta veya şifre hatalı.",
  EMAIL_NOT_VERIFIED: "Giriş için önce e-postanı doğrulaman gerekiyor.",
  INVALID_TOKEN: "Bu bağlantı geçersiz ya da süresi dolmuş.",
  VALIDATION_ERROR: "Girdiğin bilgileri kontrol et.",
  RATE_LIMITED: "Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.",
  SLUG_TAKEN: "Bu adres kullanımda, başka bir tane dene.",
  INVALID_DEPOSIT: "Depozito fiyatı aşamaz.",
  SLOT_UNAVAILABLE: "Bu saat az önce doldu. Başka bir saat seç.",
  TOO_MANY_APPONINTMENTS:
    "Bu e-posta ile en fazla 3 yaklaşan randevu alınabilir.",
  DATE_TOO_FAR: "Bu tarih için henüz randevu alınamıyor.",
  APPOINTMENT_IN_PAST: "Geçmiş bir randevu değiştirilemez.",
  APPOINTMENT_CANCELLED: "Bu randevu zaten iptal edilmiş.",
};

export type ParsedError = { message: string; code: string | null };

export function parseApiError(error: unknown): ParsedError {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return {
        message: "Sunucuya ulaşılamadı. Bağlantını kontrol et.",
        code: null,
      };
    }

    const code: string | null = error.response.data?.error?.code ?? null;
    return {
      message: (code && messages[code]) || "Bir şeyler ters gitti.",
      code,
    };
  }

  return { message: "Bir şeyler ters gitti.", code: null };
}
