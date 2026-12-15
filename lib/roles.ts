import type { Role } from "./types";
export type PageId = "overview" | "availability" | "equipment" | "issues" | "damage" | "maintenance" | "people";
export const PAGES: Record<PageId, { href: string; label: string }> = {
  overview: { href: "/dashboard", label: "Overview" },
  availability: { href: "/dashboard/availability", label: "Availability" },
  equipment: { href: "/dashboard/equipment", label: "Equipment" },
  issues: { href: "/dashboard/issues", label: "Issue & return" },
  damage: { href: "/dashboard/damage", label: "Damage reports" },
  maintenance: { href: "/dashboard/maintenance", label: "Maintenance" },
  people: { href: "/dashboard/people", label: "People" },
};
export const ROLES: Record<Role, { label: string; does: string; pages: PageId[] }> = {
  admin: { label: "Lab Admin", does: "Oversees every lab, record and account", pages: ["overview", "availability", "equipment", "issues", "damage", "maintenance", "people"] },
  staff: { label: "Lab Staff", does: "Registers, issues and receives equipment", pages: ["overview", "availability", "equipment", "issues", "damage", "maintenance"] },
  technician: { label: "Technician", does: "Repairs, calibrates and services equipment", pages: ["overview", "availability", "damage", "maintenance"] },
  faculty: { label: "Faculty", does: "Borrows for classes and requests servicing", pages: ["overview", "availability", "issues", "damage", "maintenance"] },
  student: { label: "Student", does: "Borrows equipment and reports damage", pages: ["overview", "availability", "issues", "damage"] },
};
export const ROLE_ORDER: Role[] = ["student", "faculty", "staff", "technician", "admin"];
/** Lab staff and admins run the inventory; technicians join them on repairs. */
export const canManage = (r: Role) => r === "admin" || r === "staff";
export const canRepair = (r: Role) => canManage(r) || r === "technician";
export const canRequestJob = (r: Role) => canRepair(r) || r === "faculty";
export const canBorrow = (r: Role) => r !== "technician";
