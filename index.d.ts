import type { Readable, Writable } from "node:stream";

export declare const API: string;
export declare const KEY_URL: string;
export declare const MCP_URL: string;
export declare const USAGE: string;

export declare class MemecoinApiError extends Error {
  constructor(message: string, status?: number, code?: string);
  name: "MemecoinApiError";
  status?: number;
  code?: string;
}

export interface ForwardOptions {
  key?: string;
  url?: string;
  timeoutMs?: number;
}

export interface ServeOptions extends ForwardOptions {
  input?: Readable;
  output?: Writable;
}

export declare function forward(msg: Record<string, unknown>, options?: ForwardOptions): Promise<Record<string, unknown>[]>;
export declare function serve(options?: ServeOptions): Promise<void>;
export declare function run(): Promise<null>;
