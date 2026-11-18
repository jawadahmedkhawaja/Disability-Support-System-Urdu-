import React from "react";

export function ResourceIcon({
  type,
  className = "w-9 h-9 text-[#338a4e]",
}: {
  type: string;
  className?: string;
}) {
  switch (type) {
    case "electric_wheelchair":
      // Lightning bolt icon as shown in ui.jpeg top-right card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
        </svg>
      );

    case "tricycle":
      // Tricycle / bicycle icon as shown in ui.jpeg top-left card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="5.5" cy="17.5" r="3.5" />
          <circle cx="18.5" cy="17.5" r="3.5" />
          <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
          <path d="M5.5 17.5L9 11h6l3.5 6.5" />
        </svg>
      );

    case "wheelchair":
      // Wheelchair accessible icon as shown in ui.jpeg second-row right card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="11" cy="4.5" r="2" fill="currentColor" stroke="none" />
          <path d="M11 7v6h5l2 5" />
          <path d="M11 10h4" />
          <path d="M13.5 16.5a4.5 4.5 0 1 1-5.8-4.3" />
        </svg>
      );

    case "walker":
      // Person walking / walker icon as shown in ui.jpeg second-row left card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="4.5" r="2" fill="currentColor" stroke="none" />
          <path d="M10 9l2-1.5 2.5 2.5v3.5" />
          <path d="M11.5 8v5.5L9 20" />
          <path d="M11.5 13.5L14 20" />
          <path d="M15.5 13.5h2.5v6.5" />
        </svg>
      );

    case "crutches":
      // Crutch icon as shown in ui.jpeg third-row right card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M14.5 3.5c1.8 0 3.5 1.7 3.5 3.5" />
          <path d="M13 5l5 5-6.5 6.5L8 13l5-8z" />
          <path d="M9.8 14.8L5 19.5" />
          <path d="M11.5 9.5l3 3" />
        </svg>
      );

    case "listening_device":
      // Ear / hearing aid icon as shown in ui.jpeg third-row left card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M6 8.5a6.5 6.5 0 1 1 11.2 4.5c-1.2 1.5-2.2 2.7-2.7 4.5a3 3 0 0 1-5.5.5" />
          <path d="M9.5 9a3 3 0 0 1 5 2c0 1.3-.8 2-1.5 2.8" />
          <path d="M4 13a9 9 0 0 1 0-6" />
          <circle cx="7" cy="18.5" r="1" fill="currentColor" />
        </svg>
      );

    case "white_stick":
      // Blind person with white cane icon as shown in ui.jpeg fourth-row right card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="10.5" cy="4.5" r="2" fill="currentColor" stroke="none" />
          <path d="M8.5 10l2-2.5 3 2.5 2 2.5" />
          <path d="M10.5 7.5v6L8 20" />
          <path d="M10.5 13.5L13 20" />
          <path d="M15.5 12.5L20 20" />
        </svg>
      );

    case "artificial_limb":
      // Heart / medical support icon for prosthetic & artificial limbs
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 21s-6.5-4.35-9-8.5C1.2 9.4 2.8 5.5 6.5 5.5c2.1 0 3.8 1.2 5.5 3 1.7-1.8 3.4-3 5.5-3 3.7 0 5.3 3.9 3.5 7-2.5 4.15-9 8.5-9 8.5z" />
          <path d="M12 9.5v5" />
          <path d="M9.5 12h5" />
        </svg>
      );

    case "sewing_machine":
    default:
      // Gear / cog icon as shown in ui.jpeg fourth-row left card
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}
