export type Role = "super" | "admin" | "staff" | "technician" | "faculty" | "student";
export type LabId = "CSE" | "EEE" | "PHM" | "MEC" | "ROB" | "CHE" | "PHY" | "CIV" | "BIO" | "BOT" | "ZOO" | "TEX" | "MED";

export interface Workspace { universityId: string; universityName: string; departmentId: string; departmentName: string }
export interface User extends Workspace {
  id: string; name: string; email: string; idNo: string; role: Role; passHash?: string; active: boolean;
}
export type Condition = "Excellent" | "Good" | "Fair" | "Damaged";
export interface Equipment {
  id: string; name: string; short: string; kind: string; labId: LabId; room: string; total: number;
  condition: Condition; calibratedOn: string; specs: string; addedOn: string; retired?: boolean;
}
export type LoanStatus = "requested" | "issued" | "returned" | "rejected";
export interface Loan {
  id: string; equipmentId: string; qty: number; borrower: string; borrowerId: string; purpose: string;
  requestedOn: string; dueOn: string; status: LoanStatus; issuedOn?: string; returnedOn?: string; returnCondition?: Condition;
}
export type Severity = "Low" | "Medium" | "High";
export type DamageStatus = "open" | "in_maintenance" | "repaired" | "dismissed";
export interface Damage {
  id: string; equipmentId: string; severity: Severity; description: string; reporter: string; reporterId: string;
  reportedOn: string; status: DamageStatus;
}
export type JobStatus = "requested" | "in_progress" | "completed";
export type JobType = "Repair" | "Calibration" | "Servicing";
export interface Job {
  id: string; equipmentId: string; type: JobType; priority: Severity; description: string;
  requestedBy: string; requestedOn: string; status: JobStatus; assignee?: string; damageId?: string; completedOn?: string; resolution?: string;
}
export interface Activity { id: string; at: number; who: string; text: string; equipmentId?: string }
export interface Data { equipment: Equipment[]; loans: Loan[]; damage: Damage[]; jobs: Job[]; activity: Activity[]; people: User[]; seq: number; labs?: LabId[]; kit?: number }
