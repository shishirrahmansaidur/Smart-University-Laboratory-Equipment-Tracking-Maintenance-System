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
  { id: "CSE", tab: "CSE Lab", name: "CSE Networks & Embedded Lab", focus: "Computing, IoT and networking", room: "Room 402", accent: "#2f5d8a", shelf: 196, lower: true, slots: [s("CSE-101", 160, 400), s("CSE-204", 360, 196), s("CSE-115", 150, 508), s("CSE-108", 373, 400), s("CSE-201", 186, 196), s("CSE-207", 289, 508), s("CSE-312", 572, 400), s("CSE-405", 534, 196), s("CSE-210", 430, 508), s("CSE-121", 573, 508)] },
  { id: "EEE", tab: "EEE Lab", name: "EEE Power & Circuits Lab", focus: "Electronics and power systems", room: "Room 305", accent: "#b5622f", shelf: 196, slots: [s("EEE-101", 179, 400), s("EEE-114", 171, 196), s("EEE-203", 533, 196), s("EEE-219", 378, 400), s("EEE-126", 344, 196), s("EEE-310", 559, 400)] },
  { id: "PHM", tab: "Pharmacy Lab", name: "Pharmaceutics & Analysis Lab", focus: "Pharmaceutics and analytical chemistry", room: "Room 210", accent: "#3b7f86", shelf: 196, slots: [s("PHM-301", 170, 400), s("PHM-105", 544, 196), s("PHM-210", 397, 400), s("PHM-118", 192, 196), s("PHM-122", 375, 196), s("PHM-315", 587, 400)] },
  { id: "MEC", tab: "Mechanical Lab", name: "Mechanical Workshop & Engines Lab", focus: "Machining, engines and precision measurement", room: "Room 006", accent: "#b03a3a", lower: true, slots: [s("MEC-101", 179, 400), s("MEC-204", 382, 400), s("MEC-310", 563, 400), s("MEC-118", 357, 508), s("MEC-121", 164, 508), s("MEC-215", 552, 508)] },
  { id: "ROB", tab: "Robotics Lab", name: "Robotics & Mechatronics Lab", focus: "Automation, control and prototyping", room: "Room 108", accent: "#c4812c", lower: true, slots: [s("ROB-101", 170, 400), s("ROB-214", 380, 400), s("ROB-307", 570, 400), s("ROB-122", 338, 508), s("ROB-218", 543, 508), s("ROB-110", 155, 508)] },
  { id: "CHE", tab: "Chemistry Lab", name: "Applied Chemistry Lab", focus: "Synthesis, titration and separation", room: "Room 214", accent: "#6a5a94", lower: true, slots: [s("CHE-112", 109, 400), s("CHE-305", 286, 400), s("CHE-140", 468, 400), s("CHE-118", 609, 400), s("CHE-125", 254, 508), s("CHE-210", 499, 508)] },
  { id: "PHY", tab: "Physics Lab", name: "Physics Lab", focus: "Optics, mechanics and modern physics", room: "Room 208", accent: "#3a5fa8", lower: true, slots: [s("PHY-101", 196, 400), s("PHY-205", 423, 400), s("PHY-310", 588, 400), s("PHY-118", 362, 508), s("PHY-122", 168, 508), s("PHY-126", 554, 508)] },
  { id: "CIV", tab: "Civil Lab", name: "Materials & Survey Lab", focus: "Concrete, soil and surveying", room: "Room 012", accent: "#8a6a45", lower: true, slots: [s("CIV-101", 173, 400), s("CIV-206", 372, 400), s("CIV-310", 559, 400), s("CIV-118", 394, 508), s("CIV-112", 182, 508), s("CIV-125", 572, 508)] },
  { id: "BIO", tab: "Life Sciences Lab", name: "Life Sciences Lab", focus: "Microbiology, genetics and health", room: "Room 318", accent: "#4c7d4a", shelf: 196, slots: [s("BIO-101", 550, 196), s("BIO-204", 186, 196), s("BIO-310", 154, 400), s("BIO-115", 582, 400), s("BIO-212", 375, 196), s("BIO-320", 375, 400)] },
  { id: "BOT", tab: "Botany Lab", name: "Botany & Plant Science Lab", focus: "Plant growth, anatomy and herbarium work", room: "Room 320", accent: "#5c8a3a", shelf: 196, slots: [s("BOT-101", 144, 400), s("BOT-204", 544, 196), s("BOT-310", 558, 400), s("BOT-118", 204, 196), s("BOT-122", 387, 196), s("BOT-315", 341, 400)] },
  { id: "ZOO", tab: "Zoology Lab", name: "Zoology Lab", focus: "Animal diversity, anatomy and behaviour", room: "Room 322", accent: "#8a5a34", shelf: 196, slots: [s("ZOO-101", 174, 400), s("ZOO-204", 190, 196), s("ZOO-310", 549, 196), s("ZOO-118", 560, 400), s("ZOO-212", 379, 196), s("ZOO-126", 374, 400)] },
  { id: "TEX", tab: "Textile Lab", name: "Textile Testing Lab", focus: "Yarn, fabric and wet processing", room: "Room 116", accent: "#a04f64", shelf: 196, slots: [s("TEX-101", 174, 400), s("TEX-118", 173, 196), s("TEX-205", 564, 400), s("TEX-302", 540, 196), s("TEX-122", 353, 196), s("TEX-310", 378, 400)] },
  { id: "MED", tab: "Media Lab", name: "Media & Language Lab", focus: "Arts, business, language and media", room: "Room 503", accent: "#56616e", lower: true, slots: [s("MED-101", 296, 400), s("MED-110", 109, 400), s("MED-205", 498, 400), s("MED-118", 636, 400), s("MED-122", 251, 508), s("MED-130", 493, 508)] },
];
export const labOf = (id: LabId) => LABS.find((l) => l.id === id)!;
