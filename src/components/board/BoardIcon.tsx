import {
  Bookmark,
  Briefcase,
  Code2,
  Film,
  Folder,
  Gamepad2,
  GraduationCap,
  Heart,
  Lightbulb,
  Music,
  Plane,
  Sparkles,
} from 'lucide-react';
import type { BoardIconName } from '../../lib/types';

export const BOARD_ICON_OPTIONS: { name: BoardIconName; label: string }[] = [
  { name: 'bookmark', label: 'Bookmark' },
  { name: 'gamepad', label: 'Game' },
  { name: 'plane', label: 'Travel' },
  { name: 'graduation-cap', label: 'Study' },
  { name: 'briefcase', label: 'Work' },
  { name: 'lightbulb', label: 'Ideas' },
  { name: 'film', label: 'Media' },
  { name: 'heart', label: 'Personal' },
  { name: 'folder', label: 'Folder' },
  { name: 'code', label: 'Code' },
  { name: 'music', label: 'Music' },
  { name: 'sparkles', label: 'Inspo' },
];

export function BoardIcon({
  name,
  className = 'h-4 w-4',
}: {
  name: BoardIconName;
  className?: string;
}) {
  const props = { className, strokeWidth: 1.9 };
  switch (name) {
    case 'gamepad':
      return <Gamepad2 {...props} />;
    case 'plane':
      return <Plane {...props} />;
    case 'graduation-cap':
      return <GraduationCap {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'lightbulb':
      return <Lightbulb {...props} />;
    case 'film':
      return <Film {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'folder':
      return <Folder {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'bookmark':
    default:
      return <Bookmark {...props} />;
  }
}
