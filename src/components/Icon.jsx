import { User, Heart, ShoppingBag, House, ShoppingBasket, Tag, Phone, Mail, MapPin, Wallet, Package, Menu, X, ChevronDown, Search, ArrowRight, Trash2, Lock, Check, Eye, Star, Play, Pause, ChevronLeft, ChevronRight, Leaf, ShieldCheck, CalendarDays } from 'lucide-react'

/* Lucide icons (the set shadcn/ui uses), under the short names the pages already call. */
const ICONS = {
  user: User, heart: Heart, bag: ShoppingBag, home: House, basket: ShoppingBasket, tag: Tag,
  phone: Phone, mail: Mail, pin: MapPin, wallet: Wallet, jar: Package, menu: Menu, x: X,
  chevron: ChevronDown, search: Search, arrow: ArrowRight, trash: Trash2, lock: Lock, check: Check, eye: Eye, star: Star, play: Play, pause: Pause, prev: ChevronLeft, next: ChevronRight, leaf: Leaf, shield: ShieldCheck, calendar: CalendarDays,
}

export default function Icon({ name, size = 22, fill = 'none' }) {
  const Glyph = ICONS[name]
  return Glyph ? <Glyph className="ico" size={size} strokeWidth={1.75} fill={fill} aria-hidden="true" /> : null
}
