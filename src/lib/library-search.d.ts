import type { Paper } from "./papers";
import type { ParsedBarcode } from "./barcode.js";

export function normalizeSession(value: string | null | undefined): string;
export function matchingBarcode(query: string, code: string): ParsedBarcode | null;
export function matchesLibraryQuery(item: {code: string; barcode?: string; paper?: Paper}, query: string): boolean;
