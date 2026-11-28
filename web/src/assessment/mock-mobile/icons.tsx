"use client";
// Inline SVG icons (stroke 2, 24 px, currentColor) for the generic phone-app kit (04-mobile-kit.md §6.1).
import type { ReactNode } from "react";

function Svg({ children, className = "size-6" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const BackIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M15 18l-6-6 6-6" /></Svg>
);
export const MoreIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none" /></Svg>
);
export const CloseIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M18 6L6 18M6 6l12 12" /></Svg>
);
export const SearchIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Svg>
);
export const FilterIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z" /></Svg>
);
export const AttachIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></Svg>
);
export const SendIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></Svg>
);
export const CheckIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M5 13l4 4L19 7" /></Svg>
);
export const ChevronRightIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M9 6l6 6-6 6" /></Svg>
);
export const ChevronDownIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M6 9l6 6 6-6" /></Svg>
);
export const LockIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>
);
export const UserIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></Svg>
);
export const WifiIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M5 12.55a11 11 0 0 1 14 0" /><path d="M8.5 16.05a6 6 0 0 1 7 0" /><circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none" /></Svg>
);
export const AirplaneIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" /></Svg>
);
export const ClockIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
);
export const PrinterIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M6 9V3h12v6" /><rect x="4" y="9" width="16" height="8" rx="2" /><path d="M6 14h12v7H6z" /></Svg>
);
export const FolderIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></Svg>
);
export const FileIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /></Svg>
);
export const SettingsIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></Svg>
);
export const PhoneIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" /></Svg>
);
export const ChatIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5z" /></Svg>
);
export const MailIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></Svg>
);
export const PlusIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 5v14M5 12h14" /></Svg>
);
export const TrashIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M6 6l1 14h10l1-14" /></Svg>
);
export const FlagIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M4 21V4" /><path d="M4 4h12l-2 4 2 4H4" /></Svg>
);
export const ArrowUpIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></Svg>
);
export const ArrowDownIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 5v14" /><path d="M6 13l6 6 6-6" /></Svg>
);

export const PowerIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 3v9" /><path d="M6.3 6.3a8 8 0 1 0 11.4 0" /></Svg>
);
export const RestartIcon = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v5h-5" /></Svg>
);
