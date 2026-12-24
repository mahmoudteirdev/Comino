/* Phosphor icons behind Camino's own names, so a screen imports the meaning
   (IconSearch) and the library stays swappable in one place. The /ssr build is
   used because Server Components render these too; per-icon paths keep the full
   set out of dev compiles. */

import type { Icon, IconProps } from '@phosphor-icons/react/dist/lib/types';
import { BellIcon } from '@phosphor-icons/react/dist/ssr/Bell';
import { HouseIcon } from '@phosphor-icons/react/dist/ssr/House';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { UsersIcon } from '@phosphor-icons/react/dist/ssr/Users';
import { UserIcon } from '@phosphor-icons/react/dist/ssr/User';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { CaretLeftIcon } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRightIcon } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { CaretUpIcon } from '@phosphor-icons/react/dist/ssr/CaretUp';
import { CaretDownIcon } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { MapPinIcon } from '@phosphor-icons/react/dist/ssr/MapPin';
import { CalendarBlankIcon } from '@phosphor-icons/react/dist/ssr/CalendarBlank';
import { HeartIcon } from '@phosphor-icons/react/dist/ssr/Heart';
import { BookmarkSimpleIcon } from '@phosphor-icons/react/dist/ssr/BookmarkSimple';
import { ChatCircleIcon } from '@phosphor-icons/react/dist/ssr/ChatCircle';
import { MapTrifoldIcon } from '@phosphor-icons/react/dist/ssr/MapTrifold';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr/Play';
import { ShieldCheckIcon } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';
import { WarningIcon } from '@phosphor-icons/react/dist/ssr/Warning';
import { PhoneIcon } from '@phosphor-icons/react/dist/ssr/Phone';
import { SunIcon } from '@phosphor-icons/react/dist/ssr/Sun';
import { ShareNetworkIcon } from '@phosphor-icons/react/dist/ssr/ShareNetwork';
import { ClockIcon } from '@phosphor-icons/react/dist/ssr/Clock';
import { FileTextIcon } from '@phosphor-icons/react/dist/ssr/FileText';
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/ssr/DownloadSimple';
import { CertificateIcon } from '@phosphor-icons/react/dist/ssr/Certificate';
import { MedalIcon } from '@phosphor-icons/react/dist/ssr/Medal';
import { PaperPlaneRightIcon } from '@phosphor-icons/react/dist/ssr/PaperPlaneRight';

export type { IconProps };

function icon(Glyph: Icon, weight: IconProps['weight'] = 'bold') {
  return function CaminoIcon(props: IconProps) {
    return <Glyph size={19} weight={weight} aria-hidden {...props} />;
  };
}

/* The brand mark is Camino's own route glyph, not a library icon. */
export const IconBrand = ({ size = 19, ...rest }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    {...rest}
  >
    <circle cx="6" cy="19" r="3" />
    <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
    <circle cx="18" cy="5" r="3" />
  </svg>
);

export const IconBell = icon(BellIcon);
export const IconHome = icon(HouseIcon);
export const IconSearch = icon(MagnifyingGlassIcon);
export const IconUsers = icon(UsersIcon);
export const IconUser = icon(UserIcon);
export const IconCheck = icon(CheckIcon);
export const IconChevronLeft = icon(CaretLeftIcon);
export const IconChevronRight = icon(CaretRightIcon);
export const IconChevronUp = icon(CaretUpIcon);
export const IconChevronDown = icon(CaretDownIcon);
export const IconMapPin = icon(MapPinIcon);
export const IconCalendar = icon(CalendarBlankIcon);
export const IconHeart = icon(HeartIcon);
export const IconBookmark = icon(BookmarkSimpleIcon);
export const IconMessage = icon(ChatCircleIcon);
export const IconMap = icon(MapTrifoldIcon);
export const IconPlay = icon(PlayIcon, 'fill');
export const IconShield = icon(ShieldCheckIcon);
export const IconPlus = icon(PlusIcon);
export const IconX = icon(XIcon);
export const IconAlert = icon(WarningIcon);
export const IconPhone = icon(PhoneIcon);
export const IconSun = icon(SunIcon);
export const IconShare = icon(ShareNetworkIcon);
export const IconClock = icon(ClockIcon);
export const IconDoc = icon(FileTextIcon);
export const IconDownload = icon(DownloadSimpleIcon);
export const IconCertificate = icon(CertificateIcon);
export const IconBadge = icon(MedalIcon);
export const IconSend = icon(PaperPlaneRightIcon);
