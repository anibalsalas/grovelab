import type { Access, CollectionConfig } from "payload";
import { APIError } from "payload";

import { MENSAJE_SIN_RECUPERACION, RECUPERACION_POR_CORREO } from "../lib/acceso/recuperacion.ts";
import type { User } from "../payload-types.ts";

export type UserPanelRole = "administrador" | "editor" | "ventas";

function isAdministrador(user: User | null | undefined): boolean {
  return user?.role === "administrador";
}

function userFromAuth(
  user: User | Record<string, unknown> | null | undefined,
): User | null | undefined {
  if (!user || typeof user !== "object") {
    return undefined;
  }
  if ("role" in user) {
    return user as User;
  }
  return undefined;
}

const usersCollectionAccess: {
  create: Access;
  delete: Access;
  read: Access;
  unlock: Access;
  update: Access;
} = {
  create: ({ req }) => isAdministrador(userFromAuth(req.user)),
  delete: ({ req }) => isAdministrador(userFromAuth(req.user)),
  // Por defecto Payload deja que CUALQUIER usuario con sesión desbloquee cualquier cuenta: con eso un
  // editor o un vendedor se saltaría el límite de intentos contra la cuenta de un administrador
  // (adivinar, desbloquear, adivinar…). Solo el administrador desbloquea (plan 07, F9-T03).
  unlock: ({ req }) => isAdministrador(userFromAuth(req.user)),
  read: ({ req }) => {
    const user = userFromAuth(req.user);
    if (!user) {
      return false;
    }
    if (isAdministrador(user)) {
      return true;
    }
    return {
      id: {
        equals: user.id,
      },
    };
  },
  update: ({ req, id }) => {
    const user = userFromAuth(req.user);
    if (!user) {
      return false;
    }
    if (isAdministrador(user)) {
      return true;
    }
    return user.id === id;
  },
};

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Usuario",
    plural: "Usuarios",
  },
  admin: {
    group: "Administración",
    useAsTitle: "email",
    defaultColumns: ["email", "role", "updatedAt"],
    description: "Cuentas del panel y su rol. Solo el administrador las crea y las gestiona.",
    hidden: ({ user }) => !isAdministrador(userFromAuth(user)),
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 600_000,
  },
  access: usersCollectionAccess,
  hooks: {
    beforeOperation: [
      ({ operation }) => {
        // Sin proveedor de correo Payload diría «Correo enviado» y no enviaría nada (plan 07, D18).
        if (operation === "forgotPassword" && !RECUPERACION_POR_CORREO) {
          throw new APIError(MENSAJE_SIN_RECUPERACION, 403);
        }
      },
    ],
  },
  fields: [
    {
      name: "role",
      type: "select",
      label: "Rol",
      required: true,
      defaultValue: "editor",
      admin: { components: { Cell: "/components/panel/celda-rol-usuario#CeldaRolUsuario" } },
      options: [
        {
          label: "Administrador",
          value: "administrador",
        },
        {
          label: "Editor",
          value: "editor",
        },
        {
          label: "Ventas",
          value: "ventas",
        },
      ],
      access: {
        create: ({ req }) => isAdministrador(userFromAuth(req.user)),
        update: ({ req }) => isAdministrador(userFromAuth(req.user)),
      },
    },
  ],
};
