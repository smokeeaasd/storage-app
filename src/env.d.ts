declare namespace NodeJS {
  interface ProcessEnv {
    readonly GCP_PROJECT_ID: string
    readonly GCP_BUCKET_NAME: string
  }
}