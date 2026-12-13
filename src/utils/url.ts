import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileSpreadsheet,
  Link2,
  Megaphone,
  MessageSquareText,
  Radar,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import {AgentTool} from '../types/tools';

export function extractDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname;
  } catch {
    return rawUrl;
  }
}

export function normalizeAndValidateUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function formatLaunchTime(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function getToolIcon(iconKey: AgentTool['iconKey']) {
  switch (iconKey) {
    case 'clipboard-check':
      return ClipboardCheck;
    case 'shield-alert':
      return ShieldAlert;
    case 'radar':
      return Radar;
    case 'message-square-text':
      return MessageSquareText;
    case 'book-open':
      return BookOpen;
    case 'file-spreadsheet':
      return FileSpreadsheet;
    case 'calendar-days':
      return CalendarDays;
    default:
      return Link2;
  }
}

export type NoticeTone = 'live' | 'new' | 'updated';

export function getToolNotice(tool: AgentTool): {label: string; tone: NoticeTone} | null {
  if (tool.statusLabel === '') {
    return null;
  }
  const label = (tool.statusLabel ?? 'Now Live').trim();
  if (!label) {
    return null;
  }
  const lower = label.toLowerCase();
  if (lower.includes('new')) {
    return {label, tone: 'new'};
  }
  if (lower.includes('update')) {
    return {label, tone: 'updated'};
  }
  return {label, tone: 'live'};
}

export function getNoticeIcon(tone: NoticeTone) {
  return tone === 'live' ? Radio : Megaphone;
}
