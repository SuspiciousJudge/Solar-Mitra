import type { Request, Response } from 'express';
import { MaintenanceTaskModel } from '../models/MaintenanceTask';
import { ApplicationModel } from '../models/Application';
import { generateMaintenanceTaskId } from '../utils/ids';
import { sendSuccess, sendError } from '../utils/apiResponse';

const DUST_CITIES = ['Delhi', 'Jaipur', 'Kanpur', 'Lucknow', 'Agra', 'Varanasi', 'Ahmedabad', 'Jodhpur', 'Kota'];
const COASTAL_CITIES = ['Mumbai', 'Chennai', 'Kochi', 'Visakhapatnam', 'Goa', 'Mangalore'];

function getCleaningIntervalDays(city: string): number {
  if (DUST_CITIES.some((c) => city.toLowerCase().includes(c.toLowerCase()))) return 14;
  if (COASTAL_CITIES.some((c) => city.toLowerCase().includes(c.toLowerCase()))) return 30;
  return 21;
}

function addDays(date: string, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function generateSchedule(req: Request, res: Response) {
  const { applicationId } = req.body;
  if (!applicationId) return sendError(res, 'applicationId is required', 400);

  const app = await ApplicationModel.findOne({ applicationId }).lean();
  if (!app) return sendError(res, 'Application not found', 404);

  const existing = await MaintenanceTaskModel.countDocuments({ applicationId });
  if (existing > 0) {
    const tasks = await MaintenanceTaskModel.find({ applicationId }).sort({ dueDate: 1 }).lean();
    return sendSuccess(res, tasks);
  }

  const city = app.journey?.property?.city ?? app.location.split(',')[0].trim();
  const installDate = app.updatedAt.toISOString().slice(0, 10);
  const cleaningDays = getCleaningIntervalDays(city);

  const tasks = [
    { type: 'cleaning' as const, title: 'Panel Cleaning', description: `Clean solar panels. Recommended every ${cleaningDays} days for ${city}.`, dueDate: addDays(installDate, cleaningDays), recurrenceDays: cleaningDays },
    { type: 'inspection' as const, title: 'Annual Inspection', description: 'Full system inspection — wiring, mounting, panel condition.', dueDate: addDays(installDate, 365), recurrenceDays: 365 },
    { type: 'inverter_check' as const, title: 'Inverter Health Check', description: 'Check inverter display, error codes, ventilation.', dueDate: addDays(installDate, 180), recurrenceDays: 180 },
    { type: 'warranty_expiry' as const, title: 'Panel Warranty Reminder', description: 'Panel performance warranty check — verify degradation specs.', dueDate: addDays(installDate, 10 * 365), recurrenceDays: 0 },
    { type: 'tilt_adjustment' as const, title: 'Seasonal Tilt Adjustment', description: 'Adjust panel tilt for winter season to maximize generation.', dueDate: addDays(installDate, 180), recurrenceDays: 180 },
  ];

  const created = await MaintenanceTaskModel.insertMany(
    tasks.map((t) => ({
      ...t,
      taskId: generateMaintenanceTaskId(),
      applicationId,
      phone: app.phone,
      status: 'upcoming',
    })),
  );

  return sendSuccess(res, created, 201);
}

export async function listTasks(req: Request, res: Response) {
  const { applicationId } = req.params;
  const tasks = await MaintenanceTaskModel.find({ applicationId }).sort({ dueDate: 1 }).lean();

  const now = new Date().toISOString().slice(0, 10);
  const enriched = tasks.map((t) => ({
    ...t,
    status: t.status === 'completed' || t.status === 'skipped' ? t.status : t.dueDate < now ? 'overdue' : t.dueDate <= addDays(now, 7) ? 'due' : 'upcoming',
  }));

  return sendSuccess(res, enriched);
}

export async function completeTask(req: Request, res: Response) {
  const { taskId } = req.params;
  const task = await MaintenanceTaskModel.findOne({ taskId });
  if (!task) return sendError(res, 'Task not found', 404);

  task.completedAt = new Date().toISOString();
  task.status = 'completed';
  await task.save();

  if (task.recurrenceDays > 0) {
    await MaintenanceTaskModel.create({
      taskId: generateMaintenanceTaskId(),
      applicationId: task.applicationId,
      phone: task.phone,
      type: task.type,
      title: task.title,
      description: task.description,
      dueDate: addDays(task.dueDate, task.recurrenceDays),
      recurrenceDays: task.recurrenceDays,
      status: 'upcoming',
    });
  }

  return sendSuccess(res, task);
}

export async function skipTask(req: Request, res: Response) {
  const { taskId } = req.params;
  const task = await MaintenanceTaskModel.findOneAndUpdate(
    { taskId },
    { $set: { status: 'skipped' } },
    { new: true },
  );
  if (!task) return sendError(res, 'Task not found', 404);
  return sendSuccess(res, task);
}
