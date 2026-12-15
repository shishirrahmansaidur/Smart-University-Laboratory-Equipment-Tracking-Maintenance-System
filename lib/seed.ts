import type { Condition, Damage, Data, Equipment, Job, LabId, Loan, Role, Severity, User, Workspace } from "./types";
import { labOf } from "./labs";

export const iso = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const fmtDate = (s?: string) => (s ? new Date(s + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Not set");

type Row = [id: string, name: string, short: string, kind: string, total: number, issued: number, out: number, specs: string, cond?: Condition];
const rows: Row[] = [
  ["CSE-201", "Raspberry Pi 5 AI Dev Kit", "Pi 5 AI kit", "pi", 18, 4, 0, "8 GB RAM, AI accelerator HAT, 27 W supply"],
  ["CSE-108", "Cisco Catalyst 2960 Switch Rack", "Switch rack", "rack", 5, 1, 0, "24-port managed switches, 12U rack"],
  ["CSE-312", "Xilinx Artix-7 FPGA Trainer Board", "FPGA trainer", "fpga", 12, 3, 0, "Artix-7 FPGA, switches, LEDs, Pmod ports"],
  ["CSE-405", "Meta Quest 3 XR Research Headset", "XR headset", "vr", 4, 1, 1, "Mixed reality headset with two controllers"],
  ["EEE-101", "Digital Storage Oscilloscope (100MHz)", "Oscilloscope", "scope", 12, 2, 0, "100 MHz, 4 channels, 1 GSa/s"],
  ["EEE-114", "Programmable DC Bench Power Supply", "DC supply", "psu", 16, 1, 0, "0–30 V, 0–5 A, two channels"],
  ["EEE-203", "Arbitrary Function Generator", "Function generator", "funcgen", 10, 1, 1, "25 MHz, two channels, 14-bit"],
  ["EEE-219", "Fluke 87V Industrial Multimeter", "Multimeter", "meter", 20, 0, 0, "True RMS, 1000 V CAT III"],
  ["PHM-301", "Shimadzu UV-Vis Spectrophotometer", "UV-Vis spectrophotometer", "spectro", 3, 1, 0, "190–1100 nm, double beam"],
  ["PHM-105", "Analytical Microbalance (0.1mg)", "Microbalance", "balance", 6, 0, 0, "220 g capacity, 0.1 mg readability"],
  ["PHM-210", "High-Speed Refrigerated Centrifuge", "Centrifuge", "centrifuge", 4, 0, 1, "15,000 rpm, −10 to 40 °C", "Fair"],
  ["PHM-118", "8-Channel Digital Micropipette Set", "Micropipette set", "pipettes", 15, 3, 0, "0.5–300 µL, 8 channels"],
  ["ROB-101", "6-Axis Collaborative Robot Arm", "Robot arm", "arm", 3, 1, 0, "5 kg payload, 850 mm reach"],
  ["ROB-214", "Enclosed FDM 3D Printer", "3D printer", "printer", 6, 1, 1, "256 mm build volume, PLA, PETG and ABS"],
  ["ROB-307", "PLC Automation Trainer Panel", "PLC trainer", "plc", 8, 2, 0, "14 inputs, 10 outputs, touch HMI"],
  ["ROB-122", "Autonomous Mobile Robot Platform", "Mobile robot", "rover", 5, 2, 0, "2D lidar, depth camera, ROS 2"],
  ["CHE-112", "Digital Burette Titration Stand", "Titration stand", "burette", 14, 3, 0, "50 mL burette, 0.01 mL resolution"],
  ["CHE-305", "Rotary Evaporator with Water Bath", "Rotary evaporator", "rotovap", 3, 0, 1, "20–280 rpm, bath up to 95 °C", "Fair"],
  ["CHE-140", "Magnetic Hotplate Stirrer", "Hotplate stirrer", "hotplate", 16, 4, 0, "Up to 340 °C, 100–1500 rpm"],
  ["CHE-118", "Benchtop pH & Conductivity Meter", "pH meter", "ph", 10, 1, 0, "pH 0–14, ±0.002 accuracy"],
  ["CIV-101", "Compression Testing Machine (2000kN)", "Compression tester", "utm", 2, 0, 0, "2000 kN, digital readout"],
  ["CIV-206", "Motorised Sieve Shaker", "Sieve shaker", "sieve", 4, 0, 1, "8 sieves, 200 mm diameter"],
  ["CIV-310", "Electronic Total Station", "Total station", "station", 8, 3, 0, "2″ accuracy, 500 m reflectorless"],
  ["CIV-118", "Concrete Rebound Hammer", "Rebound hammer", "hammer", 9, 2, 0, "10–70 N/mm² range"],
  ["BIO-101", "Trinocular Compound Microscope", "Microscope", "microscope", 24, 5, 1, "40×–1000×, LED, camera port"],
  ["BIO-204", "Gradient PCR Thermal Cycler", "PCR cycler", "pcr", 4, 1, 0, "96 wells, 4–99 °C"],
  ["BIO-310", "Microbiological Incubator", "Incubator", "incubator", 5, 0, 0, "Ambient +5 to 80 °C, 53 L"],
  ["BIO-115", "Vertical Autoclave Steriliser", "Autoclave", "autoclave", 3, 0, 1, "50 L, 121–134 °C"],
  ["TEX-101", "Industrial Lockstitch Machine", "Lockstitch machine", "sewing", 20, 4, 1, "5,000 stitches per minute, direct drive"],
  ["TEX-118", "Digital Yarn Twist Tester", "Twist tester", "twist", 5, 1, 0, "25–500 mm gauge length"],
  ["TEX-205", "Lab Dyeing Machine", "Dyeing machine", "dyeing", 3, 0, 0, "12 beakers, up to 140 °C"],
  ["TEX-302", "Colour Matching Spectrophotometer", "Colour spectrophotometer", "spectro", 3, 1, 0, "360–740 nm, D65 illuminant"],
  ["MED-101", "Creative Workstation (27-inch)", "Workstation", "workstation", 24, 6, 1, "4K display, 32 GB RAM, editing suite"],
  ["MED-110", "Mirrorless Camera & Tripod Kit", "Camera kit", "camera", 8, 3, 0, "4K video, 24–70 mm lens"],
  ["MED-205", "Portable Laser Projector", "Projector", "projector", 6, 2, 0, "4,000 lumens, Full HD"],
  ["MED-118", "Studio Condenser Microphone", "Microphone", "mic", 10, 2, 0, "Cardioid, USB and XLR"],
  ["MEC-101", "Precision Centre Lathe", "Centre lathe", "lathe", 3, 0, 0, "330 mm swing, 750 mm between centres"],
  ["MEC-204", "Bench Drill Press", "Drill press", "drill", 4, 0, 1, "16 mm chuck, 12 speeds, 550 W"],
  ["MEC-310", "Four-Stroke Engine Test Rig", "Engine test rig", "engine", 2, 0, 0, "Single cylinder with dynamometer and data display"],
  ["MEC-118", "Digital Vernier Caliper (150mm)", "Digital caliper", "caliper", 25, 5, 0, "0–150 mm, 0.01 mm resolution"],
  ["PHY-101", "Laser Optics Bench", "Optics bench", "optics", 8, 2, 0, "1 m rail, 650 nm laser, lenses and slits"],
  ["PHY-205", "Van de Graaff Generator", "Van de Graaff", "vdg", 3, 0, 1, "Up to 200 kV, with discharge sphere"],
  ["PHY-310", "Simple Pendulum Apparatus", "Pendulum set", "pendulum", 12, 2, 0, "Digital timer, angle scale, brass bob"],
  ["PHY-118", "Geiger-Müller Counter", "Geiger counter", "geiger", 6, 1, 0, "Alpha, beta and gamma, 0.01 µSv/h"],
  ["BOT-101", "Plant Growth Chamber", "Growth chamber", "growth", 3, 0, 1, "10–40 °C, humidity and LED light control"],
  ["BOT-204", "Stereo Dissecting Microscope", "Stereo microscope", "stereo", 16, 4, 0, "7×–45× zoom, LED top and base light"],
  ["BOT-310", "Portable Photosynthesis Meter", "Photosynthesis meter", "photosyn", 2, 1, 0, "CO₂ and water vapour, clip-on leaf chamber"],
  ["BOT-118", "Herbarium Plant Press", "Plant press", "press", 20, 5, 0, "30 × 45 cm boards, blotters and straps"],
  ["ZOO-101", "Live Specimen Aquarium", "Aquarium", "aquarium", 5, 0, 0, "120 L, filter, heater and LED hood"],
  ["ZOO-204", "Preserved Specimen Jar Set", "Specimen jars", "jars", 18, 3, 0, "Fish, amphibian and reptile specimens"],
  ["ZOO-310", "Insect Display Case", "Insect case", "insects", 9, 2, 0, "Six labelled orders, glass lid"],
  ["ZOO-118", "Dissection Instrument Kit", "Dissection kit", "dissect", 30, 6, 0, "14 stainless steel tools with tray"],
];
/** Drawings that can be picked when registering new equipment. */
export const KINDS: [string, string][] = [...new Map(rows.map((r) => [r[3], r[2]] as [string, string])).entries()].sort((a, b) => a[1].localeCompare(b[1]));

const names = ["Nusrat Jahan", "Tanzim Hossain", "Farhana Akter", "Imran Kabir", "Sadia Rahman", "Mehedi Hasan", "Ayesha Siddiqua", "Arif Chowdhury", "Maliha Tasnim", "Rakib Uddin", "Sumaiya Islam", "Nafis Ahmed"];
const purposes = ["Lab course, section A", "Final year project", "Thesis measurements", "Class demonstration", "Practice for lab exam", "Research data collection"];
const faults: Record<string, [string, Severity]> = {
  "CSE-405": ["Left controller tracking drops out after a few minutes", "Medium"],
  "EEE-203": ["Channel 2 output reads low and drifts", "Medium"],
  "PHM-210": ["Loud vibration above 9,000 rpm", "High"],
  "ROB-214": ["Nozzle clogs and the first layer does not stick", "Low"],
  "CHE-305": ["Vacuum seal leaks at the condenser joint", "High"],
  "CIV-206": ["Timer does not stop the motor", "Medium"],
  "BIO-101": ["Fine focus knob slips on one unit", "Low"],
  "BIO-115": ["Door gasket needs replacing", "High"],
  "TEX-101": ["Needle bar is out of alignment", "Medium"],
  "MEC-204": ["Drive belt slips under load", "Medium"],
  "PHY-205": ["Belt slips and the dome does not charge", "Medium"],
  "BOT-101": ["Humidity reading is stuck at 60%", "Medium"],
  "MED-101": ["Display flickers after start-up", "Low"],
};

export const DEMO_PEOPLE: Record<Exclude<Role, "super">, { name: string; idNo: string; email: string }> = {
  admin: { name: "Dr. Kamal Hossain", idNo: "ADM-001", email: "admin@demo.unilab" },
  staff: { name: "Rubina Yasmin", idNo: "LAB-014", email: "staff@demo.unilab" },
  technician: { name: "Shafiq Alam", idNo: "TEC-007", email: "technician@demo.unilab" },
  faculty: { name: "Tanvir Ahmed Fahim", idNo: "FAC-022", email: "faculty@demo.unilab" },
  student: { name: "Nusrat Jahan", idNo: "STU-1001", email: "student@demo.unilab" },
};

/** Builds one university's starting records. Availability is never stored: it follows from loans, damage and jobs. */
export function createSeed(ws: Workspace): Data {
  let n = 100, k = 0;
  const loans: Loan[] = [], damage: Damage[] = [], jobs: Job[] = [];
  const staff = DEMO_PEOPLE.staff.name, tech = DEMO_PEOPLE.technician.name;

  const equipment: Equipment[] = rows.map(([id, name, short, kind, total, issued, out, specs, cond], i) => {
    const labId = id.slice(0, 3) as LabId;
    for (let j = 0; j < issued; j++, k++) {
      const p = k % names.length, start = -(2 + ((k * 5) % 11));
      loans.push({
        id: `LN-${++n}`, equipmentId: id, qty: 1, borrower: names[p], borrowerId: `STU-${1001 + p}`, purpose: purposes[k % purposes.length],
        requestedOn: iso(start - 1), issuedOn: iso(start), dueOn: iso(k % 9 === 4 ? -2 : 1 + ((k * 3) % 9)), status: "issued",
      });
    }
    if (out) {
      const [description, severity] = faults[id], sent = i % 3 !== 0, started = i % 2 === 1;
      const d: Damage = {
        id: `DR-${++n}`, equipmentId: id, severity, description, reporter: names[i % names.length], reporterId: `STU-${1001 + (i % names.length)}`,
        reportedOn: iso(-(1 + (i % 6))), status: sent ? "in_maintenance" : "open",
      };
      damage.push(d);
      if (sent) jobs.push({
        id: `MT-${++n}`, equipmentId: id, type: "Repair", priority: severity, description, requestedBy: staff, requestedOn: d.reportedOn,
        status: started ? "in_progress" : "requested", assignee: started ? tech : undefined, damageId: d.id,
      });
    }
    return {
      id, name, short, kind, labId, room: labOf(labId).room, total, condition: cond ?? (i % 4 === 0 ? "Excellent" : "Good"),
      calibratedOn: iso(-(20 + ((i * 37) % 260))), specs, addedOn: iso(-(300 + i * 11)),
    };
  });

  const waiting: [string, number][] = [["CSE-312", 1], ["EEE-101", 3], ["PHM-105", 0], ["CHE-140", 5], ["BIO-101", 8]];
  for (const [equipmentId, p] of waiting) loans.push({
    id: `LN-${++n}`, equipmentId, qty: 1, borrower: names[p], borrowerId: `STU-${1001 + p}`, purpose: purposes[p % purposes.length],
    requestedOn: iso(0), dueOn: iso(7), status: "requested",
  });
  ["EEE-219", "CSE-201", "PHM-301"].forEach((equipmentId, i) => {
    loans.push({
      id: `LN-${++n}`, equipmentId, qty: 1, borrower: names[i], borrowerId: `STU-${1001 + i}`, purpose: purposes[i], requestedOn: iso(-20),
      issuedOn: iso(-19), dueOn: iso(-12), returnedOn: iso(-13), returnCondition: "Good", status: "returned",
    });
    jobs.push({
      id: `MT-${++n}`, equipmentId, type: "Calibration", priority: "Low", description: "Scheduled yearly calibration", requestedBy: staff,
      requestedOn: iso(-40), status: "completed", assignee: tech, completedOn: iso(-36), resolution: "Calibrated and within tolerance",
    });
    equipment.find((e) => e.id === equipmentId)!.calibratedOn = iso(-36);
  });

  const person = (name: string, idNo: string, email: string, role: Role): User => ({ ...ws, id: idNo, name, idNo, email, role, active: true });
  const people = [
    ...(Object.keys(DEMO_PEOPLE) as (keyof typeof DEMO_PEOPLE)[]).map((r) => person(DEMO_PEOPLE[r].name, DEMO_PEOPLE[r].idNo, DEMO_PEOPLE[r].email, r)),
    ...names.slice(1).map((nm, i) => person(nm, `STU-${1002 + i}`, nm.toLowerCase().replace(" ", ".") + "@demo.unilab", "student")),
  ];
  const now = Date.now(), H = 3600e3;
  const activity = [
    { who: names[3], text: "requested 1 × Oscilloscope", equipmentId: "EEE-101", at: now - 0.6 * H },
    { who: tech, text: "started work on 3D printer", equipmentId: "ROB-214", at: now - 3 * H },
    { who: staff, text: "issued 1 × Hotplate stirrer", equipmentId: "CHE-140", at: now - 6 * H },
    { who: names[6], text: "reported damage on Centrifuge", equipmentId: "PHM-210", at: now - 26 * H },
  ].map((a, i) => ({ ...a, id: `A${i}` }));
  return { equipment, loans, damage, jobs, activity, people, seq: n };
}
