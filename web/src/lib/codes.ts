import { randomInt } from "node:crypto";
import { CODE_ALPHABET, CODE_LENGTH } from "./config";

/** "abc-def " -> "ABCDEF". What people type is matched against the stored normalised code. */
export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** "ABCDEF" -> "ABC-DEF", easier to read on a printed slip. */
export function formatCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code;
}

/** Cryptographically random code from the unambiguous alphabet. */
export function generateCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}
