import {
  AlertCircle,
  Bell,
  Briefcase,
  Building,
  CheckCircle2,
  FileText,
  GraduationCap,
  Heart,
  Mail,
  Send,
  Smile,
  Sparkles,
  ThumbsUp,
  Users,
  type LucideIcon,
} from 'lucide-react';

/** Icons lesson content refers to by name (the database stores the name, not the component). */
const ICONS: Record<string, LucideIcon> = { AlertCircle, Bell, Briefcase, Building, CheckCircle2, FileText, GraduationCap, Heart, Mail, Send, Smile, Sparkles, ThumbsUp, Users };

export function lessonIcon(name: string): LucideIcon {
  return ICONS[name] ?? FileText;
}

/** Rows whose `icon` is a stored icon name, with the icon component put back. */
export function withIcons<T extends { icon: string }>(rows: T[]): Array<Omit<T, 'icon'> & { icon: LucideIcon }> {
  return rows.map((r) => ({ ...r, icon: lessonIcon(r.icon) }));
}
