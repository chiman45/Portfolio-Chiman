/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional form backend (Formspree, Web3Forms, your own API). POST JSON. */
  readonly VITE_FORM_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '@fontsource-variable/*'
