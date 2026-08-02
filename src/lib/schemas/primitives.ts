import { z } from "zod";

// The legacy PHP/PDO layer returns numbers as strings depending on driver/column,
// and booleans as 0/1 ints (sometimes strings). Every schema field goes through
// these defensive coercers — mirrors `PDOString` in the legacy src/models.ts.

export const zNum = z.coerce.number();
export const zInt = z.coerce.number().int();

export const zStr = z.preprocess(
  (v) => (typeof v === "number" ? String(v) : v),
  z.string(),
);

export const zBool01 = z.preprocess(
  (v) => v === true || v === 1 || v === "1",
  z.boolean(),
);

export const zNullableStr = zStr.nullable();
export const zNullableNum = zNum.nullable();
