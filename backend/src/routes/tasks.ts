import { Router } from 'express';
import { z } from 'zod';
import prisma from '../prisma';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Protect all task routes
router.use(authenticateToken);

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['pending', 'in-progress', 'completed']).optional(),
});

// GET /tasks with pagination, filtering, searching
router.get('/', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { page = '1', limit = '10', status, search } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const whereClause: any = { userId };

  if (status) {
    whereClause.status = status;
  }

  if (search) {
    whereClause.title = {
      contains: search as string,
    };
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where: whereClause,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.task.count({ where: whereClause })
  ]);

  res.json({
    data: tasks,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    }
  });
});

// POST /tasks
router.post('/', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const parsedData = taskSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      ...parsedData,
      userId,
    },
  });

  res.status(201).json(task);
});

// GET /tasks/:id
router.get('/:id', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(task);
});

// PATCH /tasks/:id
router.patch('/:id', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { id } = req.params;
  const parsedData = taskSchema.partial().parse(req.body);

  const task = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: parsedData,
  });

  res.json(updatedTask);
});

// DELETE /tasks/:id
router.delete('/:id', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  await prisma.task.delete({
    where: { id },
  });

  res.json({ message: 'Task deleted successfully' });
});

// PATCH /tasks/:id/toggle
router.patch('/:id/toggle', async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const newStatus = task.status === 'completed' ? 'pending' : 'completed';

  const updatedTask = await prisma.task.update({
    where: { id },
    data: { status: newStatus },
  });

  res.json(updatedTask);
});

export default router;
