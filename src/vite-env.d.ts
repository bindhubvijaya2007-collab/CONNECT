/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional server-side proxy that forwards VY chat requests to a real model. */
  readonly VITE_VYBE_AI_PROXY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
