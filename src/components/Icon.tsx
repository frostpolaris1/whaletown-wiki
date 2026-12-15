import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Code,
  Coins,
  Compass,
  Database,
  ExternalLink,
  FileText,
  Fish,
  Flag,
  Flame,
  GitBranch,
  Hammer,
  Home,
  Info,
  Layers,
  Leaf,
  Map,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Newspaper,
  Package,
  Pickaxe,
  Radio,
  RefreshCw,
  Route,
  Scale,
  Search,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Sparkles,
  Sprout,
  Sun,
  Terminal,
  Trophy,
  Users,
  Utensils,
  Waves,
  Wheat,
  Wrench,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';

type IconComponent = ComponentType<{ className?: string; strokeWidth?: number }>;

const ICONS: Record<string, IconComponent> = {
  AlertTriangle, ArrowUpRight, BookOpen, Box, CheckCircle, ChevronDown, ChevronRight, Circle, Clock, Code, Coins, Compass, Database, ExternalLink, FileText, Fish, Flag, Flame, GitBranch, Hammer, Home, Info, Layers, Leaf, Map, MapPin, Menu, MessageSquare, Moon, Newspaper, Package, Pickaxe, Radio, RefreshCw, Route, Scale, Search, ShieldCheck, Ship, ShoppingCart, Sparkles, Sprout, Sun, Terminal, Trophy, Users, Utensils, Waves, Wheat, Wrench, X,
};

export function Icon({ name, className = 'h-4 w-4', strokeWidth = 1.8 }: { name: string; className?: string; strokeWidth?: number }) {
  const Component = ICONS[name] || Circle;
  return <Component className={className} strokeWidth={strokeWidth} />;
}
