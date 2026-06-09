import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth';
import { sendTelegramAlert } from '../services/telegram';

const router = Router();
const prisma = new PrismaClient();

const checkInSchema = z.object({
  employeeId: z.string().cuid(),
  method: z.enum(['QR', 'PIN', 'FACE', 'MANUAL']),
});

// POST /api/attendance/check-in
router.post('/check-in', authenticateToken, async (req: Request, res: Response) => {
  try {
    const body = checkInSchema.parse(req.body);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await prisma.attendance.findFirst({
      where: { employeeId: body.employeeId, checkIn: { gte: today }, checkOut: null },
    });
    if (existing) return res.status(409).json({ error: 'Already checked in today' });

    const attendance = await prisma.attendance.create({
      data: { employeeId: body.employeeId, method: body.method, checkIn: new Date() },
      include: { employee: { select: { name: true } } },
    });

    // Send late arrival alert after 9:30 AM
    const h = new Date().getHours(), m = new Date().getMinutes();
    if (h > 9 || (h === 9 && m > 30)) {
      await sendTelegramAlert(
        'Late: ' + attendance.employee.name + ' checked in at ' + new Date().toTimeString().slice(0, 5)
      );
    }
    res.json({ success: true, attendance });
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/attendance/check-out
router.post('/check-out', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { employeeId } = z.object({ employeeId: z.string().cuid() }).parse(req.body);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const record = await prisma.attendance.findFirst({
      where: { employeeId, checkIn: { gte: today }, checkOut: null },
    });
    if (!record) return res.status(404).json({ error: 'No active check-in found' });
    const updated = await prisma.attendance.update({
      where: { id: record.id }, data: { checkOut: new Date() },
    });
    const hours = (updated.checkOut!.getTime() - updated.checkIn.getTime()) / 3600000;
    res.json({ success: true, hoursWorked: Math.round(hours * 100) / 100 });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/attendance/report
router.get('/report', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { from, to, departmentId } = req.query as Record<string, string>;
    const records = await prisma.attendance.findMany({
      where: {
        checkIn: { gte: new Date(from), lte: new Date(to) },
        ...(departmentId && { employee: { departmentId } }),
      },
      include: { employee: { select: { name: true, position: true } } },
      orderBy: { checkIn: 'desc' },
    });
    res.json({ total: records.length, records });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
