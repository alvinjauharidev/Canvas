import React from 'react';
import { WidgetType } from '../types';
import { ClockWidget } from './clock/ClockWidget';
import { GreetingWidget } from './greeting/GreetingWidget';
import { SearchWidget } from './search/SearchWidget';
import { QuickLinksWidget } from './quick-links/QuickLinksWidget';
import { TodoWidget } from './todo/TodoWidget';
import { NotesWidget } from './notes/NotesWidget';
import { WeatherWidget } from './weather/WeatherWidget';
import { PomodoroWidget } from './pomodoro/PomodoroWidget';
import { CountdownWidget } from './countdown/CountdownWidget';
import { FocusWidget } from './focus/FocusWidget';
import { QuoteWidget } from './quote/QuoteWidget';
import { WorldClockWidget } from './world-clock/WorldClockWidget';
import { YoutubeMusicWidget } from './youtube-music/YoutubeMusicWidget';
import {
  Clock,
  MessageSquare,
  Search,
  Bookmark,
  CheckSquare,
  FileText,
  CloudSun,
  Timer,
  Calendar,
  Sparkles,
  Quote,
  Globe,
  Music,
} from 'lucide-react';

export interface WidgetRegistryItem {
  type: WidgetType;
  name: string;
  category: 'General' | 'Productivity' | 'Information' | 'Navigation' | 'Media';
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultW: number;
  defaultH: number;
  minW: number;
  minH: number;
  component: React.ComponentType<any>;
}

export const WIDGET_REGISTRY: Record<WidgetType, WidgetRegistryItem> = {
  clock: {
    type: 'clock',
    name: 'Clock',
    category: 'General',
    description: 'Elegant Apple-style hero time display with 12h/24h toggle.',
    icon: Clock,
    defaultW: 6,
    defaultH: 3,
    minW: 4,
    minH: 2,
    component: ClockWidget,
  },
  greeting: {
    type: 'greeting',
    name: 'Greeting',
    category: 'General',
    description: 'Dynamic time-aware greeting message.',
    icon: MessageSquare,
    defaultW: 6,
    defaultH: 1,
    minW: 3,
    minH: 1,
    component: GreetingWidget,
  },
  search: {
    type: 'search',
    name: 'Search Bar',
    category: 'Navigation',
    description: 'Sleek search bar supporting Google, Bing, DuckDuckGo, Brave.',
    icon: Search,
    defaultW: 6,
    defaultH: 2,
    minW: 4,
    minH: 2,
    component: SearchWidget,
  },
  quickLinks: {
    type: 'quickLinks',
    name: 'Quick Links',
    category: 'Navigation',
    description: 'Minimalist shortcuts to your favorite web applications.',
    icon: Bookmark,
    defaultW: 6,
    defaultH: 2,
    minW: 3,
    minH: 2,
    component: QuickLinksWidget,
  },
  todo: {
    type: 'todo',
    name: 'Todo List',
    category: 'Productivity',
    description: 'Local minimalist task manager.',
    icon: CheckSquare,
    defaultW: 4,
    defaultH: 4,
    minW: 3,
    minH: 3,
    component: TodoWidget,
  },
  notes: {
    type: 'notes',
    name: 'Notes',
    category: 'Productivity',
    description: 'Fast local notepad for capturing quick thoughts.',
    icon: FileText,
    defaultW: 4,
    defaultH: 4,
    minW: 3,
    minH: 3,
    component: NotesWidget,
  },
  weather: {
    type: 'weather',
    name: 'Weather',
    category: 'Information',
    description: 'Current weather condition and temperature.',
    icon: CloudSun,
    defaultW: 4,
    defaultH: 2,
    minW: 3,
    minH: 2,
    component: WeatherWidget,
  },
  pomodoro: {
    type: 'pomodoro',
    name: 'Pomodoro Timer',
    category: 'Productivity',
    description: 'Focus timer for high efficiency work sessions.',
    icon: Timer,
    defaultW: 4,
    defaultH: 3,
    minW: 3,
    minH: 2,
    component: PomodoroWidget,
  },
  countdown: {
    type: 'countdown',
    name: 'Countdown',
    category: 'Productivity',
    description: 'Event countdown clock for upcoming milestones.',
    icon: Calendar,
    defaultW: 4,
    defaultH: 2,
    minW: 3,
    minH: 2,
    component: CountdownWidget,
  },
  focus: {
    type: 'focus',
    name: 'Daily Focus',
    category: 'Productivity',
    description: 'Set and display your single priority focus for the day.',
    icon: Sparkles,
    defaultW: 6,
    defaultH: 2,
    minW: 4,
    minH: 2,
    component: FocusWidget,
  },
  quote: {
    type: 'quote',
    name: 'Quote',
    category: 'General',
    description: 'Minimalist daily inspirational quote.',
    icon: Quote,
    defaultW: 6,
    defaultH: 2,
    minW: 4,
    minH: 2,
    component: QuoteWidget,
  },
  worldClock: {
    type: 'worldClock',
    name: 'World Clock',
    category: 'Information',
    description: 'Global time display for international cities.',
    icon: Globe,
    defaultW: 4,
    defaultH: 2,
    minW: 3,
    minH: 2,
    component: WorldClockWidget,
  },
  date: {
    type: 'date',
    name: 'Date',
    category: 'General',
    description: 'Standalone date headline text.',
    icon: Calendar,
    defaultW: 6,
    defaultH: 1,
    minW: 3,
    minH: 1,
    component: ClockWidget, // renders clock widget with date emphasis
  },
  text: {
    type: 'text',
    name: 'Custom Text',
    category: 'General',
    description: 'Custom text banner.',
    icon: FileText,
    defaultW: 4,
    defaultH: 1,
    minW: 2,
    minH: 1,
    component: FocusWidget,
  },
  youtubeMusic: {
    type: 'youtubeMusic',
    name: 'YouTube Music',
    category: 'Media',
    description: 'Minimal mini player with cover art, controlled by paste a song link in Settings.',
    icon: Music,
    defaultW: 8,
    defaultH: 5,
    minW: 4,
    minH: 3,
    component: YoutubeMusicWidget,
  },
};
