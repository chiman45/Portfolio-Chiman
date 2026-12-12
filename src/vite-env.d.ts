/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** EmailJS settings for the contact form (all from the EmailJS dashboard; none of them are secret). */
  readonly VITE_EMAILJS_SERVICE_ID?: string
  readonly VITE_EMAILJS_PUBLIC_KEY?: string
  /** Template that emails the message to the site owner. */
  readonly VITE_EMAILJS_TEMPLATE_ID?: string
  /** Template that emails a confirmation back to the sender. */
  readonly VITE_EMAILJS_REPLY_TEMPLATE_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '@fontsource-variable/*'
