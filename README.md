<div align="center">

# UniLab Tracker

**Smart University Laboratory Equipment Tracking & Maintenance System**

Know what every lab owns, who has it, and what needs repair.

![Next.js](https://img.shields.io/badge/Next.js-16-0d2f23?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-0d2f23?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0d2f23?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-b87d4b)

### [Open the live website](https://unilab-tracker.netlify.app)

No sign-up needed. Choose a demo role under the sign-in card.

[Download the presentation (PPTX)](https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Presentation.pptx) &nbsp;·&nbsp; [Download the report (PDF)](https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Report.pdf)

<img src="docs/screenshots/labs.png" alt="The lab explorer showing a lab bench with its equipment" width="900">

</div>

## The problem

University labs often track equipment in paper registers. It becomes hard to tell what is free, who borrowed an item, when it is due back, or whether a broken one was ever repaired.

UniLab Tracker puts all of that in one place. When something is borrowed, returned, damaged or repaired, the number available updates on every page.

## Six features

| | Feature | What it does |
|---|---|---|
| 📦 | **Equipment registration** | Add items with a lab, room, condition, calibration date and QR label |
| 🔄 | **Issue and return** | Request, approve, hand over and receive equipment, with due dates and overdue alerts |
| ⚠️ | **Damage reporting** | Describe the fault and how serious it is, then send it for repair |
| 🔧 | **Maintenance requests** | Follow each job from requested to in progress to completed |
| ✅ | **Availability** | See how many units are free, on loan or out of service |
| 📊 | **Admin dashboard** | See what needs attention today across every lab |

## How it works

```mermaid
flowchart TD
    A[Register equipment] --> B[Available]
    B --> C[Requested]
    C -->|Approved| D[On loan]
    C -->|Declined| B
    D -->|Returned in good condition| B
    D -->|Returned damaged| E[Damage report]
    E -->|No repair needed| B
    E -->|Sent to repair| F[Maintenance job]
    F -->|Completed| B
```

The available number is always calculated, never typed in by hand:

> **Available = total units − units on loan − units out of service**

## What is in the labs

13 illustrated labs hold 82 kinds of sample equipment. A few examples:

| Lab | Equipment |
|---|---|
| **CSE** | Desktop computers, laptops, ESP32, Arduino, Raspberry Pi, sensor kits, Wi-Fi routers, switch racks, FPGA boards |
| **EEE** | Oscilloscopes, power supplies, multimeters, soldering stations, motor trainers |
| **Mechanical and Robotics** | Lathe, drill press, welder, robot arm, 3D printer, drones |
| **Physics and Chemistry** | Optics bench, tuning forks, resistance boxes, glassware, rotary evaporator |
| **Life Sciences, Botany and Zoology** | Microscopes, PCR cycler, gel system, grow rack, skull models, binoculars |
| **Pharmacy, Civil, Textile and Media** | Dissolution tester, slump cone set, tensile tester, cameras, drawing tablets |

Every page has a **light and dark mode**. The first visit follows your device, and the site remembers your choice.

## Screenshots

| Admin dashboard | Equipment register |
|:---:|:---:|
| <img src="docs/screenshots/overview.png" alt="Admin dashboard"> | <img src="docs/screenshots/equipment.png" alt="Equipment register"> |
| **Issue and return** | **Maintenance board** |
| <img src="docs/screenshots/issue-return.png" alt="Issue and return page"> | <img src="docs/screenshots/maintenance.png" alt="Maintenance board"> |
| **Lab spotlight** | **Sign in** |
| <img src="docs/screenshots/spotlight.png" alt="One lab with clickable equipment pins"> | <img src="docs/screenshots/sign-in.png" alt="Sign-in page"> |
| **Labs in dark mode** | **Dashboard in dark mode** |
| <img src="docs/screenshots/labs-dark.png" alt="Lab explorer in dark mode"> | <img src="docs/screenshots/overview-dark.png" alt="Admin dashboard in dark mode"> |

<div align="center">

**It works on phones too**

<img src="docs/screenshots/mobile-labs.png" alt="Lab explorer on a phone" width="240"> &nbsp;&nbsp; <img src="docs/screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="240">

</div>

## Who can do what

| | Student | Faculty | Lab Staff | Technician | Lab Admin | Super Admin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| See availability | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Borrow equipment | ✅ | ✅ | ✅ | | ✅ | ✅ |
| Report damage | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Request maintenance | | ✅ | ✅ | ✅ | ✅ | ✅ |
| Carry out repairs | | | ✅ | ✅ | ✅ | ✅ |
| Register and issue equipment | | | ✅ | | ✅ | ✅ |
| Manage people | | | | | ✅ | ✅ |
| Change roles, delete records, manage every university | | | | | | ✅ |

## Made for every university in Bangladesh

- **172 universities** from the University Grants Commission register
- **109 departments**, each opening on a suitable lab
- **13 labs:** CSE, EEE, Pharmacy, Mechanical, Robotics, Chemistry, Physics, Civil, Life Sciences, Botany, Zoology, Textile and Media
- Can't find yours? Type the name in. Each university keeps separate records.

## Try it in two minutes

1. Open the [live website](https://unilab-tracker.netlify.app) and choose **Lab Admin**.
2. Select **Explore labs**, open a lab and click a pin on any item.
3. Issue the item and watch the available number drop.
4. Go to **Issue & return**, receive it back and mark it **Damaged**.
5. Send it to repair, then complete the job under **Maintenance**. The unit is available again.

**Restore sample data** in the side menu puts everything back.

## Presentation and report

| Presentation | Project report |
|:---:|:---:|
| <a href="https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Presentation.pptx"><img src="docs/screenshots/presentation.png" alt="Cover slide of the presentation"></a> | <a href="https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Report.pdf"><img src="docs/screenshots/report.png" alt="Three pages of the project report"></a> |
| 21 slides with speaker notes | 23 pages: use case, normalization, data dictionary, ER and HIPO diagrams |
| **[Download PPTX](https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Presentation.pptx)** (7 MB) | **[Download PDF](https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System/raw/main/docs/UniLab-Tracker-Report.pdf)** (2 MB) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/shishirrahmansaidur/Smart-University-Laboratory-Equipment-Tracking-Maintenance-System.git
cd Smart-University-Laboratory-Equipment-Tracking-Maintenance-System
npm install
npm run dev
```

Then open http://localhost:3210.

<details>
<summary><b>Project structure</b></summary>

```
app/
  page.tsx          Sign in and create account
  labs/             Lab explorer
  dashboard/        Overview, availability, equipment, issue & return,
                    damage reports, maintenance and people
components/         Equipment drawings, drawer, dialogs and shared parts
docs/               Presentation, project report and screenshots
lib/
  store.tsx         Every action and rule
  roles.ts          What each role can open and do
  seed.ts           Sample equipment, loans and reports
  universities.ts   University list
  departments.ts    Department list
```

</details>

## Roadmap

- [x] **Phase 1:** working website with sample data
- [ ] **Phase 2:** database, secure accounts and shared live records
- [ ] **Phase 3:** Android app

> [!NOTE]
> In Phase 1, accounts and records are saved only in your own browser. All people and equipment shown are sample data. Please don't enter a real password or student information.

## License

[MIT](LICENSE). Made as a university project for the Department of CSE, Bangladesh University.
