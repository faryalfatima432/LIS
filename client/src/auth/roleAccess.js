export const rolePermissions = {
  super_admin: [
    "dashboard",
    "patients",
    "tests",
    "manageTests",
    "orders",
    "samples",
    "results",
    "resultEntry",
    "reports",
    "settings",
    "users",
  ],
  lab_admin: [
    "dashboard",
    "patients",
    "tests",
    "manageTests",
    "orders",
    "samples",
    "results",
    "resultEntry",
    "reports",
    "settings",
  ],
  receptionist: ["dashboard", "patients", "orders", "reports"],
  lab_technician: [
    "dashboard",
    "tests",
    "samples",
    "results",
    "resultEntry",
    "reports",
  ],
  pathologist: ["dashboard", "tests", "results", "reports"],
  phlebotomist: ["dashboard", "samples"],
};

export const hasPageAccess = (role, page) =>
  rolePermissions[role]?.includes(page) ?? false;

export const allRoles = Object.keys(rolePermissions);
