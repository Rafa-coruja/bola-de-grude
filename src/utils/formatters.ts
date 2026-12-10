import { storeConfig } from '../config/storeConfig';
import type { SiteContent } from '../types/siteContent';

export const WEEKDAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const WEEKDAY_NAMES_FULL = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

/**
 * Formata valor numérico para moeda brasileira (R$ 0,00)
 */
export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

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
 * Formata hora/minuto para string legível ex.: 09h30 ou 19h
 */
export function formatHourLabel(hour: number, minute: number): string {
  const h = String(hour).padStart(2, '0');
  return minute > 0 ? `${h}h${String(minute).padStart(2, '0')}` : `${h}h`;
}

/**
 * Verifica status atual de funcionamento no fuso horário de Brasília (America/Sao_Paulo)
 */
export function getStoreOpenStatus(
  store?: SiteContent['store'],
  now = new Date()
): {
  isOpen: boolean;
  headline: string;
  detail: string;
} {
  const openHour = store?.openHour ?? 9;
  const openMinute = store?.openMinute ?? 30;
  const closeHour = store?.closeHour ?? 19;
  const closeMinute = store?.closeMinute ?? 0;
  const openWeekdays = store?.openWeekdays ?? [2, 3, 4, 5, 6];
  const summary = store?.openingSummary ?? storeConfig.openingHours.summary;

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

    if (openWeekdays.includes(dayIndex)) {
      const currentMinutes = hour * 60 + minute;
      const openMinutes = openHour * 60 + openMinute;
      const closeMinutes = closeHour * 60 + closeMinute;

      if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
        return {
          isOpen: true,
          headline: 'Aberto agora em Muzambinho',
          detail: `Hoje até ${formatHourLabel(closeHour, closeMinute)}`,
        };
      }

      if (currentMinutes < openMinutes) {
        return {
          isOpen: false,
          headline: `Abrimos hoje às ${formatHourLabel(openHour, openMinute)}`,
          detail: summary,
        };
      }
    }

    return {
      isOpen: false,
      headline: 'Loja física fechada no momento',
      detail: summary,
    };
  } catch {
    return {
      isOpen: true,
      headline: 'Loja física em Muzambinho',
      detail: summary,
    };
  }
}

/**
 * Sugere a próxima data válida respeitando antecedência mínima em dias e dias da semana bloqueados
 */
export function getSuggestedOrderDate(minAdvanceDays = 3, blockedWeekdays: number[] = [0, 1, 2]): string {
  const date = new Date();
  date.setDate(date.getDate() + Math.max(1, minAdvanceDays));
  let guard = 0;
  while (blockedWeekdays.includes(date.getDay()) && guard < 14) {
    date.setDate(date.getDate() + 1);
    guard += 1;
  }
  return getLocalDateISO(date);
}

/**
 * Avalia antecedência mínima em dias e se a data cai em dia bloqueado para encomendas
 */
export function evaluateOrderTimingWithRules(
  isoDate: string,
  minAdvanceDays = 3,
  blockedWeekdays: number[] = [0, 1, 2]
): {
  isPast: boolean;
  isShortNotice: boolean;
  isBlockedDay: boolean;
  weekdayName: string;
  daysDiff: number;
} {
  if (!isoDate) {
    return {
      isPast: false,
      isShortNotice: false,
      isBlockedDay: false,
      weekdayName: '',
      daysDiff: 99,
    };
  }

  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetMidnight = new Date(y, (m || 1) - 1, d || 1);

  const daysDiff = Math.round(
    (targetMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );
  const dayOfWeek = targetMidnight.getDay();

  return {
    isPast: daysDiff < 0,
    isShortNotice: daysDiff >= 0 && daysDiff < minAdvanceDays,
    isBlockedDay: blockedWeekdays.includes(dayOfWeek),
    weekdayName: WEEKDAY_NAMES_FULL[dayOfWeek] ?? '',
    daysDiff,
  };
}

/**
 * Formata lista de dias bloqueados em português legível (ex.: "Domingo, Segunda e Terça-feira")
 */
export function formatBlockedWeekdaysLabel(blockedWeekdays: number[]): string {
  const names = blockedWeekdays
    .filter((d) => d >= 0 && d <= 6)
    .map((d) => WEEKDAY_NAMES_FULL[d]);
  if (names.length === 0) return 'nenhum dia';
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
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
export function buildWhatsAppUrl(message: string, customNumber?: string): string {
  const cleanNumber = (customNumber || storeConfig.whatsappNumber).replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
