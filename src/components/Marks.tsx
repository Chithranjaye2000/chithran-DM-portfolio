import { person, external } from "@/data/identity";

export function Monogram() {
  return (
    <svg
      aria-hidden="true"
      className="monogram"
      viewBox="0 0 72 48"
      fill="none"
    >
      <path
        fill="currentColor"
        d="M45 4H24C12 4 3 13.1 3 24s9 20 21 20h6l7-8H24a12 12 0 010-24h14z"
      />
      <path fill="#a05cff" d="M42 16h-8l-7 8h8z" />
      <path
        fill="#689bff"
        d="M50 4h20l-7 8h-4v11c0 12-9 21-21 21h-3l7-8c5-2 8-6 8-13V12h-7z"
      />
      <path
        fill="#21d7ff"
        d="M50 12h9v11c0 12-9 21-21 21h-3l7-8c5-2 8-6 8-13Z"
      />
    </svg>
  );
}
export function LinkedIn() {
  return (
    <a
      className="social"
      href={person.linkedin}
      {...external}
      aria-label="LinkedIn"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="19"
        height="19"
        fill="currentColor"
      >
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.86-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.33V8.98h3.42v1.57h.05a3.75 3.75 0 013.37-1.85c3.6 0 4.28 2.37 4.28 5.46v6.29zM5.32 7.41a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zm1.78 13.04H3.54V8.98H7.1v11.47zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.46c.98 0 1.77-.78 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z" />
      </svg>
    </a>
  );
}
