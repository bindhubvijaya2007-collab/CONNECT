export type IconName =
  | 'arrow'
  | 'search'
  | 'check'
  | 'pin'
  | 'clock'
  | 'book'
  | 'spark'
  | 'menu'
  | 'close'
  | 'user'
  | 'chart'
  | 'lock'
  | 'star'
  | 'globe'
  | 'briefcase'
  | 'layers'
  | 'award'
  | 'chevron'
  | 'logout'
  | 'plus'
  | 'compass'
  | 'code'
  | 'palette'
  | 'scissors'
  | 'leaf'
  | 'wrench'
  | 'heart'
  | 'building'
  | 'calendar'
  | 'download'
  | 'edit'
  | 'filter'
  | 'graduation'
  | 'cash'
  | 'remote'
  | 'bell'
  | 'grid'
  | 'chevronDown'
  | 'users'
  | 'message'
  | 'video'
  | 'mic'
  | 'send'
  | 'link'

export function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName
  size?: number
  className?: string
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className,
  }

  switch (name) {
    case 'arrow':
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4 4" />
        </svg>
      )
    case 'check':
      return (
        <svg {...common}>
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
      )
    case 'pin':
      return (
        <svg {...common}>
          <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21z" />
          <circle cx="12" cy="10.5" r="2.4" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      )
    case 'book':
      return (
        <svg {...common}>
          <path d="M4 5.5h6a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4z" />
          <path d="M20 5.5h-6a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h6z" />
        </svg>
      )
    case 'spark':
      return (
        <svg {...common}>
          <path d="M12 3.5l1.8 4.9 4.9 1.8-4.9 1.8L12 16.9l-1.8-4.9L5.3 10.2l4.9-1.8z" />
          <path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
        </svg>
      )
    case 'menu':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      )
    case 'close':
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      )
    case 'user':
      return (
        <svg {...common}>
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...common}>
          <path d="M4 20V6M4 20h16" />
          <path d="M8 20v-6M13 20V9M18 20v-9" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...common}>
          <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
          <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
        </svg>
      )
    case 'star':
      return (
        <svg {...common}>
          <path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7z" />
        </svg>
      )
    case 'globe':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17" />
          <path d="M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z" />
        </svg>
      )
    case 'briefcase':
      return (
        <svg {...common}>
          <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
          <path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 13h17" />
        </svg>
      )
    case 'layers':
      return (
        <svg {...common}>
          <path d="M12 3.5l8 4-8 4-8-4z" />
          <path d="M4 12l8 4 8-4M4 16.5l8 4 8-4" />
        </svg>
      )
    case 'award':
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="5.5" />
          <path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" />
        </svg>
      )
    case 'chevron':
      return (
        <svg {...common}>
          <path d="M9 6l6 6-6 6" />
        </svg>
      )
    case 'logout':
      return (
        <svg {...common}>
          <path d="M14 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H14" />
          <path d="M16 8l4 4-4 4M20 12h-9" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'compass':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M15.5 8.5l-2 5-5 2 2-5z" />
        </svg>
      )
    case 'code':
      return (
        <svg {...common}>
          <path d="M8.5 8L4 12l4.5 4M15.5 8L20 12l-4.5 4M13.5 5l-3 14" />
        </svg>
      )
    case 'palette':
      return (
        <svg {...common}>
          <path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.6 0 2.2-1 2.2-2 0-1.4-1.2-1.9-1.2-3 0-1 .8-1.7 1.9-1.7h1.6a4 4 0 0 0 4-4c0-3.7-3.9-6.3-8.5-6.3z" />
          <circle cx="8" cy="10" r="1" />
          <circle cx="12" cy="7.5" r="1" />
          <circle cx="16" cy="10" r="1" />
        </svg>
      )
    case 'scissors':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="7" r="2.5" />
          <circle cx="6.5" cy="17" r="2.5" />
          <path d="M8.7 8.6L19 17M19 7L8.7 15.4" />
        </svg>
      )
    case 'leaf':
      return (
        <svg {...common}>
          <path d="M20 4C12 4 5.5 7.5 5.5 14A5.5 5.5 0 0 0 16 17.5C20 14 20 8 20 4z" />
          <path d="M4 21c2.5-6 6.5-10 12-13" />
        </svg>
      )
    case 'wrench':
      return (
        <svg {...common}>
          <path d="M15.5 4.5a4.5 4.5 0 0 0-5.9 5.4L4 15.5V20h4.5l5.6-5.6a4.5 4.5 0 0 0 5.4-5.9l-2.8 2.8-2.5-2.5z" />
        </svg>
      )
    case 'heart':
      return (
        <svg {...common}>
          <path d="M12 20s-7.5-4.6-7.5-9.5A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 3.5C19.5 15.4 12 20 12 20z" />
        </svg>
      )
    case 'building':
      return (
        <svg {...common}>
          <path d="M4 20V6.5L12 3v17M12 20h8V9l-8-2.5" />
          <path d="M7 9h2M7 13h2M7 17h2M15 12h2M15 16h2M3 20h18" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="4" y="5.5" width="16" height="15" rx="2" />
          <path d="M4 10h16M8 3.5v4M16 3.5v4" />
        </svg>
      )
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14" />
        </svg>
      )
    case 'edit':
      return (
        <svg {...common}>
          <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
          <path d="M14.5 6.5l3 3" />
        </svg>
      )
    case 'filter':
      return (
        <svg {...common}>
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
      )
    case 'graduation':
      return (
        <svg {...common}>
          <path d="M3 9l9-4 9 4-9 4z" />
          <path d="M7 11v5c0 1.5 2.2 2.5 5 2.5s5-1 5-2.5v-5M21 9v5" />
        </svg>
      )
    case 'cash':
      return (
        <svg {...common}>
          <rect x="3" y="6.5" width="18" height="11" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6.5 9.5h.01M17.5 14.5h.01" />
        </svg>
      )
    case 'remote':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="11" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
      )
    case 'bell':
      return (
        <svg {...common}>
          <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 3.2.8 4.8 1.7 5.8.5.5.1 1.4-.6 1.4H5.4c-.7 0-1.1-.9-.6-1.4.9-1 1.7-2.6 1.7-5.8z" />
          <path d="M10 20a2.2 2.2 0 0 0 4 0" />
        </svg>
      )
    case 'grid':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
        </svg>
      )
    case 'chevronDown':
      return (
        <svg {...common}>
          <path d="M6 9.5l6 6 6-6" />
        </svg>
      )
    case 'users':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M2.8 19.5c0-3 2.8-5 6.2-5s6.2 2 6.2 5" />
          <circle cx="17" cy="9.5" r="2.4" />
          <path d="M16 14.8c2.9-.3 5.2 1.4 5.2 4.2" />
        </svg>
      )
    case 'message':
      return (
        <svg {...common}>
          <path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V17H4.5A1.5 1.5 0 0 1 3 15.5V7a1.5 1.5 0 0 1 1.5-1.5z" />
          <path d="M7.5 9.5h9M7.5 13h6" />
        </svg>
      )
    case 'video':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="12" height="12" rx="2" />
          <path d="M15 10l6-3v10l-6-3z" />
        </svg>
      )
    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
        </svg>
      )
    case 'send':
      return (
        <svg {...common}>
          <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
        </svg>
      )
    case 'link':
      return (
        <svg {...common}>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.3 1.3" />
          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.3-1.3" />
        </svg>
      )
    default:
      return null
  }
}

export function categoryIcon(category: string): IconName {
  const map: Record<string, IconName> = {
    'Computer Basics': 'globe',
    'MS Office': 'layers',
    Programming: 'code',
    'Web Development': 'code',
    'AI and Data Science': 'spark',
    'Data Analytics': 'chart',
    'Graphic Design': 'palette',
    'Digital Marketing': 'spark',
    'Tailoring and Stitching': 'scissors',
    Embroidery: 'scissors',
    Handicrafts: 'layers',
    'Agriculture and Organic Farming': 'leaf',
    'Dairy Farming': 'leaf',
    'Food Processing': 'heart',
    'Cooking and Bakery': 'heart',
    'Electrical Repair': 'wrench',
    Plumbing: 'wrench',
    Welding: 'wrench',
    Carpentry: 'wrench',
    'Mobile Repair': 'wrench',
    'Beauty and Wellness': 'heart',
    Pottery: 'palette',
    'Traditional and Local Crafts': 'layers',
    Communication: 'user',
    'Spoken English': 'user',
    Entrepreneurship: 'briefcase',
    Accounting: 'cash',
    'Healthcare Assistance': 'heart',
    'Retail and Sales': 'briefcase',
  }
  return map[category] ?? 'book'
}