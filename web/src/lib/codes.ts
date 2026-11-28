import { randomInt } from "node:crypto";
import { CODE_ALPHABET, CODE_LENGTH } from "./config";

/** "zima-26 " -> "ZIMA26", "Září" -> "ZARI". What people type is matched against the stored normalised code. */
export function normalizeCode(input: string): string {
  return input
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

/** Cryptographically random code from the unambiguous alphabet. */
export function generateCode(): string {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}
