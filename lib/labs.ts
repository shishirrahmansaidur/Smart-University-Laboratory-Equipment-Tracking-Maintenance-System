import type { LabId } from "./types";
/** x is the centre and y the base line of an instrument, in the 720 x 560 station drawing. */
export interface Slot { equipmentId: string; x: number; y: number }
export interface Lab {
  id: LabId; tab: string; name: string; focus: string; room: string; accent: string;
  shelf?: number; lower?: boolean; slots: Slot[];
}
export const STAGE = { w: 720, h: 560, bench: 400, lower: 508 };
const s = (equipmentId: string, x: number, y: number): Slot => ({ equipmentId, x, y });

export const LABS: Lab[] = [
  { id: "CSE", tab: "CSE Lab", name: "CSE Networks & Embedded Lab", focus: "Networking, IoT and embedded systems", room: "Room 402", accent: "#2f5d8a", shelf: 196, slots: [s("CSE-201", 205, 196), s("CSE-405", 500, 196), s("CSE-108", 205, 400), s("CSE-312", 490, 400)] },
  { id: "EEE", tab: "EEE Lab", name: "EEE Power & Circuits Lab", focus: "Electronics and power systems", room: "Room 305", accent: "#b5622f", shelf: 196, slots: [s("EEE-114", 200, 196), s("EEE-203", 490, 196), s("EEE-101", 235, 400), s("EEE-219", 505, 400)] },
  { id: "PHM", tab: "Pharmacy Lab", name: "Pharmaceutics & Analysis Lab", focus: "Pharmaceutics and analytical chemistry", room: "Room 210", accent: "#3b7f86", shelf: 196, slots: [s("PHM-118", 205, 196), s("PHM-105", 505, 196), s("PHM-301", 220, 400), s("PHM-210", 510, 400)] },
  { id: "MEC", tab: "Mechanical Lab", name: "Mechanical Workshop & Engines Lab", focus: "Machining, engines and precision measurement", room: "Room 006", accent: "#b03a3a", lower: true, slots: [s("MEC-101", 180, 400), s("MEC-204", 388, 400), s("MEC-310", 565, 400), s("MEC-118", 360, 508)] },
  { id: "ROB", tab: "Robotics Lab", name: "Robotics & Mechatronics Lab", focus: "Automation, control and prototyping", room: "Room 108", accent: "#c4812c", lower: true, slots: [s("ROB-101", 185, 400), s("ROB-214", 385, 400), s("ROB-307", 565, 400), s("ROB-122", 360, 508)] },
  { id: "CHE", tab: "Chemistry Lab", name: "Applied Chemistry Lab", focus: "Synthesis, titration and separation", room: "Room 214", accent: "#6a5a94", slots: [s("CHE-112", 125, 400), s("CHE-305", 280, 400), s("CHE-140", 455, 400), s("CHE-118", 595, 400)] },
  { id: "PHY", tab: "Physics Lab", name: "Physics Lab", focus: "Optics, mechanics and modern physics", room: "Room 208", accent: "#3a5fa8", lower: true, slots: [s("PHY-101", 185, 400), s("PHY-205", 405, 400), s("PHY-310", 580, 400), s("PHY-118", 360, 508)] },
  { id: "CIV", tab: "Civil Lab", name: "Materials & Survey Lab", focus: "Concrete, soil and surveying", room: "Room 012", accent: "#8a6a45", lower: true, slots: [s("CIV-101", 170, 400), s("CIV-206", 360, 400), s("CIV-310", 550, 400), s("CIV-118", 360, 508)] },
  { id: "BIO", tab: "Life Sciences Lab", name: "Life Sciences Lab", focus: "Microbiology, genetics and health", room: "Room 318", accent: "#4c7d4a", shelf: 196, slots: [s("BIO-204", 205, 196), s("BIO-101", 505, 196), s("BIO-310", 205, 400), s("BIO-115", 510, 400)] },
  { id: "BOT", tab: "Botany Lab", name: "Botany & Plant Science Lab", focus: "Plant growth, anatomy and herbarium work", room: "Room 320", accent: "#5c8a3a", shelf: 196, slots: [s("BOT-118", 210, 196), s("BOT-204", 505, 196), s("BOT-101", 200, 400), s("BOT-310", 505, 400)] },
  { id: "ZOO", tab: "Zoology Lab", name: "Zoology Lab", focus: "Animal diversity, anatomy and behaviour", room: "Room 322", accent: "#8a5a34", shelf: 196, slots: [s("ZOO-204", 205, 196), s("ZOO-310", 510, 196), s("ZOO-101", 210, 400), s("ZOO-118", 510, 400)] },
  { id: "TEX", tab: "Textile Lab", name: "Textile Testing Lab", focus: "Yarn, fabric and wet processing", room: "Room 116", accent: "#a04f64", shelf: 196, slots: [s("TEX-118", 210, 196), s("TEX-302", 490, 196), s("TEX-101", 215, 400), s("TEX-205", 505, 400)] },
  { id: "MED", tab: "Media Lab", name: "Media & Language Lab", focus: "Arts, business, language and media", room: "Room 503", accent: "#56616e", slots: [s("MED-110", 115, 400), s("MED-101", 290, 400), s("MED-205", 475, 400), s("MED-118", 605, 400)] },
];
export const labOf = (id: LabId) => LABS.find((l) => l.id === id)!;
