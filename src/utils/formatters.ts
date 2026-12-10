import { storeConfig } from '../config/storeConfig';

/**
 * Aplica máscara brasileira de WhatsApp: (35) 99999-9999
 */
export function formatPhoneMask(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Valida se o telefone tem ao menos 10 dígitos (DDD + número)
 */
export function isValidBrazilianPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

/**
 * Aplica máscara de Dia/Mês de aniversário: DD/MM
 */
export function formatDayMonthMask(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Valida se DD/MM representa um dia e mês válidos
 */
export function isValidDayMonth(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return false;
  const maxDaysByMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= maxDaysByMonth[month - 1];
}

/**
 * Retorna data local no formato YYYY-MM-DD
 */
export function getLocalDateISO(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formata YYYY-MM-DD para DD/MM/AAAA
 */
export function formatDateBR(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Verifica status atual de funcionamento no fuso horário de Brasília (America/Sao_Paulo)
 */
export function getStoreOpenStatus(now = new Date()): {
  isOpen: boolean;
  headline: string;
  detail: string;
} {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekdayShort = parts.find((p) => p.type === 'weekday')?.value ?? 'Tue';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '14');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

    const weekdayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const dayIndex = weekdayMap[weekdayShort] ?? now.getDay();
    const todayRule = storeConfig.openingSchedule.find((d) => d.dayOfWeek === dayIndex);

    if (todayRule && todayRule.isOpen) {
      const currentMinutes = hour * 60 + minute;
      const openMinutes = todayRule.openHour * 60 + todayRule.openMinute;
      const closeMinutes = todayRule.closeHour * 60 + todayRule.closeMinute;

      if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
        return {
          isOpen: true,
          headline: 'Aberto agora em Muzambinho',
          detail: `Hoje até ${String(todayRule.closeHour).padStart(2, '0')}h${
            todayRule.closeMinute ? String(todayRule.closeMinute).padStart(2, '0') : ''
          }`,
        };
      }

      if (currentMinutes < openMinutes) {
        return {
          isOpen: false,
          headline: 'Abrimos hoje às 13h30',
          detail: storeConfig.openingHours.summary,
        };
      }
    }

    return {
      isOpen: false,
      headline: 'Loja física fechada no momento',
      detail: storeConfig.openingHours.summary,
    };
  } catch {
    return {
      isOpen: true,
      headline: 'Loja física em Muzambinho',
      detail: storeConfig.openingHours.summary,
    };
  }
}

/**
 * Avalia antecedência da encomenda e se cai em dia de folga fixa (Domingo/Segunda)
 */
export function evaluateOrderTiming(
  isoDate: string,
  timeStr: string,
  minAdvanceHours = storeConfig.minimumOrderAdvanceHours
): {
  isPast: boolean;
  isSameDayOrShortNotice: boolean;
  isClosedDay: boolean;
  hoursDiff: number;
} {
  if (!isoDate) {
    return { isPast: false, isSameDayOrShortNotice: false, isClosedDay: false, hoursDiff: 999 };
  }

  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '15:00';
  const target = new Date(`${isoDate}T${safeTime}:00`);
  const now = new Date();
  const hoursDiff = (target.getTime() - now.getTime()) / (1000 * 60 * 60);
  const dayOfWeek = new Date(`${isoDate}T12:00:00`).getDay();
  const daySchedule = storeConfig.openingSchedule.find((d) => d.dayOfWeek === dayOfWeek);

  return {
    isPast: hoursDiff < -1,
    isSameDayOrShortNotice: hoursDiff >= -1 && hoursDiff < minAdvanceHours,
    isClosedDay: Boolean(daySchedule && !daySchedule.isOpen),
    hoursDiff,
  };
}

/**
 * Salva payload na fila local (localStorage) como fallback seguro caso a intranet oscile
 */
export function enqueueOfflineFallback(queueKey: string, payload: Record<string, unknown>): void {
  try {
    const raw = window.localStorage.getItem(queueKey);
    const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
    const safeList = Array.isArray(existing) ? existing : [];
    safeList.push({
      ...payload,
      queuedAt: new Date().toISOString(),
    });
    window.localStorage.setItem(queueKey, JSON.stringify(safeList.slice(-25)));
  } catch {
    // Silencioso: nunca interromper o fluxo do cliente
  }
}

/**
 * Constrói URL oficial do WhatsApp com mensagem codificada
 */
export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = storeConfig.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
