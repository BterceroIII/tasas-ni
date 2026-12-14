export interface IngestionOutcome {
  status: 'SUCCESS' | 'NO_PUBLICATION' | 'BLOCKED' | 'FAILED';
  error?: string;
}

/** Receives how many records were saved, so a failed run also counts them. */
export type OnSaved = (count: number) => void;
