import {
  Bot, Boxes, BriefcaseBusiness, Camera, Cloud, Code, Compass, Database, FileText, Gauge, Globe, House, LayoutDashboard,
  Mail, MessageSquareQuote, Monitor, Palette, PenLine, Server, ShieldCheck, Smartphone, Sparkles, TrendingUp, Trophy, User, Video, Workflow, type LucideIcon,
} from "lucide-react";

/** Names the dashboard offers for services and entries, plus the ones the dock uses. */
export const ICONS: Record<string, LucideIcon> = {
  code: Code, server: Server, database: Database, cloud: Cloud, shield: ShieldCheck, workflow: Workflow,
  dashboard: LayoutDashboard, gauge: Gauge, boxes: Boxes, palette: Palette, globe: Globe, camera: Camera,
  video: Video, compass: Compass, trophy: Trophy, file: FileText, sparkles: Sparkles, monitor: Monitor,
  bot: Bot, smartphone: Smartphone, trend: TrendingUp, briefcase: BriefcaseBusiness, user: User, home: House, mail: Mail,
  quote: MessageSquareQuote, pen: PenLine,
};
