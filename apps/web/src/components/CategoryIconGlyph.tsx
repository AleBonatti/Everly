import { createElement } from 'react';
import type { IconBaseProps, IconType } from 'react-icons';
import {
    IoAirplaneOutline,
    IoBookOutline,
    IoCalendarOutline,
    IoCameraOutline,
    IoCarOutline,
    IoFilmOutline,
    IoFootballOutline,
    IoGlobeOutline,
    IoImageOutline,
    IoLogoInstagram,
    IoMusicalNotesOutline,
    IoPricetagOutline,
    IoRestaurantOutline,
    IoStarOutline,
    IoSunnyOutline,
} from 'react-icons/io5';
import type { CategoryIcon } from '@everly/shared';

// Same Ionicons as the mobile app (src/lib/categoryIcons.ts there).
const ICONS: Record<CategoryIcon, IconType> = {
    sport: IoFootballOutline,
    food: IoRestaurantOutline,
    landscape: IoImageOutline,
    camera: IoCameraOutline,
    car: IoCarOutline,
    sun: IoSunnyOutline,
    star: IoStarOutline,
    instagram: IoLogoInstagram,
    world: IoGlobeOutline,
    calendar: IoCalendarOutline,
    music: IoMusicalNotesOutline,
    film: IoFilmOutline,
    travel: IoAirplaneOutline,
    book: IoBookOutline,
};

/** A category's icon; no icon (null) shows the default catch-all one. */
export function CategoryIconGlyph({ icon, ...props }: { icon: CategoryIcon | null | undefined } & IconBaseProps) {
    return createElement(icon ? ICONS[icon] : IoPricetagOutline, props);
}
