import { withBase } from '../lib/base';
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

const PIXEL_ICON: Record<string, string> = {
  AlertTriangle: 'warning', Info: 'warning', BookOpen: 'book', Box: 'crate', CheckCircle: 'coin', Clock: 'clock', Code: 'paper',
  Coins: 'coin', Compass: 'compass', Database: 'scroll', FileText: 'paper', Fish: 'fish', Flag: 'star', Flame: 'pot', GitBranch: 'chart',
  Hammer: 'hammer', Home: 'house', Layers: 'backpack', Leaf: 'leaf', Map: 'map', MapPin: 'compass', MessageSquare: 'scroll', Moon: 'moon',
  Newspaper: 'paper', Package: 'crate', Pickaxe: 'hammer', RefreshCw: 'swap', Route: 'road', Scale: 'chart', Search: 'search',
  ShieldCheck: 'shield', Ship: 'whale', ShoppingCart: 'crate', Sparkles: 'star', Sprout: 'sprout', Sun: 'sun', Terminal: 'paper',
  Trophy: 'trophy', Users: 'person', Utensils: 'pot', Waves: 'whale', Wheat: 'sprout', Wrench: 'hammer', Circle: 'star',
};

export function Icon({ name, className = 'h-4 w-4', strokeWidth = 1.8 }: { name: string; className?: string; strokeWidth?: number }) {
  const pixel = PIXEL_ICON[name];
  if (pixel) {
    return <img src={withBase('/pixel/' + pixel + '.png')} alt="" aria-hidden="true" className={'pixel-icon ' + className} draggable={false} />;
  }
  const Component = ICONS[name] || Circle;
  return <Component className={className} strokeWidth={strokeWidth} />;
}
