<div align="center">
  <h1>⏱ Turnstile</h1>
  <p><strong>Enterprise workforce management system for large organizations</strong></p>

  ![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
  ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
  ![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
</div>

---

## 📖 Overview

**Turnstile** is a production-grade workforce management platform built for enterprises with 100–5000+ employees. Currently deployed for a Kazakhstan-based organization managing **500+ staff** across multiple departments.

## ✨ Features

- **🕐 Attendance Tracking** — Check-in/out via QR code, PIN, or face recognition
- **📅 Shift Scheduling** — Drag-and-drop shift planner with conflict detection
- **💰 Payroll Export** — Generate payroll reports in Excel / 1C-compatible formats
- **📊 Analytics Dashboard** — Overtime, lateness, absences — all visualized
- **👥 Department Management** — Hierarchical org structure support
- **📱 Mobile App Ready** — REST API consumed by iOS/Android apps
- **🌍 Multi-timezone** — Supports distributed teams across timezones
- **📧 Notifications** — Email + Telegram bot alerts for absences

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript |
| Styling | TailwindCSS + Radix UI |
| State | Zustand + React Query |
| Backend | Node.js + Express |
| Database | PostgreSQL 16 |
| ORM | Prisma |
| Auth | JWT + Refresh Tokens |
| Export | ExcelJS + PDFKit |
| Deploy | Docker + VPS |

## 🚀 Getting Started

```bash
git clone https://github.com/wpalish/turnstile.git
cd turnstile

# Backend
cd api && npm install
cp .env.example .env
npx prisma migrate dev
npm run dev

# Frontend (new terminal)
cd ../client && npm install
npm run dev
```

## 📁 Project Structure

```
turnstile/
├── api/                    # Node.js + Express backend
│   ├── src/
│   │   ├── routes/         # REST API routes
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth, validation
│   │   └── jobs/           # Scheduled tasks (cron)
│   └── prisma/
│       └── schema.prisma
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   ├── Schedule/
│   │   │   ├── Employees/
│   │   │   └── Reports/
│   │   ├── components/
│   │   └── store/          # Zustand stores
└── docker-compose.yml
```

## 📊 Database Schema (key models)

```prisma
model Employee {
  id           String       @id @default(cuid())
  name         String
  position     String
  department   Department   @relation(fields: [deptId], references: [id])
  deptId       String
  attendances  Attendance[]
  shifts       Shift[]
}

model Attendance {
  id         String    @id @default(cuid())
  employeeId String
  checkIn    DateTime
  checkOut   DateTime?
  method     String    // QR | PIN | FACE
  employee   Employee  @relation(fields: [employeeId], references: [id])
}

model Shift {
  id         String   @id @default(cuid())
  employeeId String
  startTime  DateTime
  endTime    DateTime
  type       String   // MORNING | EVENING | NIGHT
}
```

## ⚙️ Environment Variables

```env
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret
JWT_REFRESH_SECRET=your-refresh-secret
TELEGRAM_BOT_TOKEN=...
SMTP_HOST=smtp.gmail.com
```

## 📄 License

MIT © [Алишер Нурсаин](https://github.com/wpalish)

---

<div align="center">
  <sub>Built with ❤️ in Astana, Kazakhstan 🇰🇿</sub>
</div>
