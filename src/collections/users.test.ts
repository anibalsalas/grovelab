import type { Access, AccessArgs } from "payload";
import { describe, expect, it } from "vitest";

import { Users } from "./users.ts";

/** Llama a una regla de acceso de Usuarios con un usuario simulado (o sin sesión). */
async function acceso(nombre: "create" | "delete" | "read" | "unlock" | "update", usuario: unknown, id?: number | string) {
  const regla = Users.access?.[nombre] as Access;
  return regla({ req: { user: usuario }, id } as unknown as AccessArgs);
}

const administrador = { id: 1, collection: "users", role: "administrador", email: "a@grovelab.pe" };
const editor = { id: 2, collection: "users", role: "editor", email: "e@grovelab.pe" };
const ventas = { id: 3, collection: "users", role: "ventas", email: "v@grovelab.pe" };

describe("permisos de Usuarios", () => {
  it.each(["create", "delete", "unlock"] as const)("solo el administrador puede %s", async (accion) => {
    expect(await acceso(accion, administrador)).toBe(true);
    expect(await acceso(accion, editor)).toBe(false);
    expect(await acceso(accion, ventas)).toBe(false);
    expect(await acceso(accion, undefined)).toBe(false);
  });

  it("desbloquear cuentas está restringido (si no, cualquier usuario se saltaría el límite de intentos)", async () => {
    // Payload deja desbloquear a cualquier usuario con sesión si no se define esta regla.
    expect(Users.access?.unlock).toBeTypeOf("function");
    expect(await acceso("unlock", editor)).toBe(false);
  });

  it("cada usuario lee solo su cuenta; el administrador lee todas", async () => {
    expect(await acceso("read", administrador)).toBe(true);
    expect(await acceso("read", editor)).toEqual({ id: { equals: 2 } });
    expect(await acceso("read", ventas)).toEqual({ id: { equals: 3 } });
    expect(await acceso("read", undefined)).toBe(false);
  });

  it("cada usuario edita solo su cuenta; el administrador edita todas", async () => {
    expect(await acceso("update", administrador, 2)).toBe(true);
    expect(await acceso("update", editor, 2)).toBe(true);
    expect(await acceso("update", editor, 3)).toBe(false);
    expect(await acceso("update", ventas, 1)).toBe(false);
    expect(await acceso("update", undefined, 1)).toBe(false);
  });

  it("el rol solo lo cambia un administrador", async () => {
    const campoRol = Users.fields.find((campo) => "name" in campo && campo.name === "role");
    const reglaActualizar = (campoRol && "access" in campoRol ? campoRol.access?.update : undefined) as Access | undefined;
    expect(reglaActualizar).toBeTypeOf("function");
    const evaluar = (usuario: unknown) => reglaActualizar?.({ req: { user: usuario } } as unknown as AccessArgs);
    expect(await evaluar(administrador)).toBe(true);
    expect(await evaluar(editor)).toBe(false);
    expect(await evaluar(ventas)).toBe(false);
  });

  it("la cuenta se bloquea tras 5 intentos fallidos por 10 minutos", () => {
    expect(Users.auth).toMatchObject({ maxLoginAttempts: 5, lockTime: 600_000 });
  });
});
