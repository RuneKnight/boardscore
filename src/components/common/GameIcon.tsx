import {
  Award,
  Bird,
  Building2,
  Castle,
  Coins,
  Compass,
  Crown,
  Dices,
  Droplets,
  Egg,
  Feather,
  Fish,
  Flame,
  FlaskConical,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  Mountain,
  PawPrint,
  Shield,
  Sparkles,
  Sprout,
  Star,
  Store,
  Sun,
  Target,
  Trees,
  Trophy,
  Users,
  Waves,
  Wheat,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Award,
  Bird,
  Building2,
  Castle,
  Coins,
  Compass,
  Crown,
  Dices,
  Droplets,
  Egg,
  Feather,
  Fish,
  Flame,
  FlaskConical,
  Landmark,
  Layers,
  Leaf,
  MapPin,
  Mountain,
  PawPrint,
  Shield,
  Sparkles,
  Sprout,
  Star,
  Store,
  Sun,
  Target,
  Trees,
  Trophy,
  Users,
  Waves,
  Wheat,
};

interface GameIconProps {
  name?: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function GameIcon({
  name,
  size = 20,
  className,
  style,
}: GameIconProps) {
  const Icon = (name && ICON_MAP[name]) || Dices;
  return <Icon size={size} className={className} style={style} />;
}
