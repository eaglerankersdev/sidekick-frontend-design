import {
  Calculator,
  CalendarCheck,
  CalendarX,
  Camera,
  ClipboardList,
  Clock,
  CreditCard,
  FileSignature,
  FileText,
  Inbox,
  Layers,
  MapPin,
  MessageSquare,
  PhoneMissed,
  Receipt,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  type LucideProps,
} from "lucide-react";
import { TowTruck } from "./NavIcon";

/** Icons editors can pick for pain points (mirrors POINT_ICONS in the CMS). Unknown names show nothing. */
const map: Record<string, React.ComponentType<LucideProps>> = {
  inbox: Inbox,
  "phone-missed": PhoneMissed,
  clock: Clock,
  "calendar-x": CalendarX,
  "calendar-check": CalendarCheck,
  calculator: Calculator,
  "file-text": FileText,
  "file-signature": FileSignature,
  receipt: Receipt,
  "credit-card": CreditCard,
  camera: Camera,
  "map-pin": MapPin,
  truck: TowTruck,
  users: Users,
  "message-square": MessageSquare,
  "clipboard-list": ClipboardList,
  layers: Layers,
  sparkles: Sparkles,
  "shield-check": ShieldCheck,
  "trending-up": TrendingUp,
};

export function PointIcon({ name, ...props }: { name?: string | null } & LucideProps) {
  const Icon = name ? map[name] : undefined;
  return Icon ? <Icon aria-hidden {...props} /> : null;
}
