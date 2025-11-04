import { Request, Response } from 'express';
import prisma from '../config/database';

export const getAllRoadmaps = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const roadmaps = await prisma.roadmap.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        infrastructure: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            solution: true,
          },
        },
        _count: {
          select: {
            items: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ roadmaps });
  } catch (error) {
    console.error('Get roadmaps error:', error);
    res.status(500).json({ error: 'Failed to fetch roadmaps' });
  }
};

export const getRoadmapById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const roadmap = await prisma.roadmap.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        infrastructure: true,
        items: {
          include: {
            solution: true,
          },
          orderBy: {
            plannedDate: 'asc',
          },
        },
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!roadmap) {
      res.status(404).json({ error: 'Roadmap not found' });
      return;
    }

    res.json({ roadmap });
  } catch (error) {
    console.error('Get roadmap error:', error);
    res.status(500).json({ error: 'Failed to fetch roadmap' });
  }
};

export const createRoadmap = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { name, description, startDate, endDate, infrastructureId } = req.body;

    if (!name || !startDate || !endDate) {
      res.status(400).json({ error: 'Name, startDate, and endDate are required' });
      return;
    }

    const roadmap = await prisma.roadmap.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        infrastructureId,
        userId: req.user.id,
      },
      include: {
        infrastructure: true,
      },
    });

    res.status(201).json({ roadmap });
  } catch (error) {
    console.error('Create roadmap error:', error);
    res.status(500).json({ error: 'Failed to create roadmap' });
  }
};

export const updateRoadmap = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { name, description, startDate, endDate, status } = req.body;

    const existing = await prisma.roadmap.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Roadmap not found' });
      return;
    }

    const roadmap = await prisma.roadmap.update({
      where: { id },
      data: {
        name,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
      },
    });

    res.json({ roadmap });
  } catch (error) {
    console.error('Update roadmap error:', error);
    res.status(500).json({ error: 'Failed to update roadmap' });
  }
};

export const deleteRoadmap = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const existing = await prisma.roadmap.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Roadmap not found' });
      return;
    }

    await prisma.roadmap.delete({
      where: { id },
    });

    res.json({ message: 'Roadmap deleted successfully' });
  } catch (error) {
    console.error('Delete roadmap error:', error);
    res.status(500).json({ error: 'Failed to delete roadmap' });
  }
};

export const addRoadmapItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { roadmapId } = req.params;
    const {
      solutionId,
      plannedDate,
      estimatedCost,
      priority,
      notes,
      quarter,
      year,
    } = req.body;

    // Verify roadmap ownership
    const roadmap = await prisma.roadmap.findFirst({
      where: {
        id: roadmapId,
        userId: req.user.id,
      },
    });

    if (!roadmap) {
      res.status(404).json({ error: 'Roadmap not found' });
      return;
    }

    if (!solutionId || !plannedDate) {
      res.status(400).json({ error: 'solutionId and plannedDate are required' });
      return;
    }

    const item = await prisma.roadmapItem.create({
      data: {
        roadmapId,
        solutionId,
        plannedDate: new Date(plannedDate),
        estimatedCost,
        priority: priority || 3,
        notes,
        quarter: quarter || Math.ceil(new Date(plannedDate).getMonth() / 3) + 1,
        year: year || new Date(plannedDate).getFullYear(),
      },
      include: {
        solution: true,
      },
    });

    res.status(201).json({ item });
  } catch (error) {
    console.error('Add roadmap item error:', error);
    res.status(500).json({ error: 'Failed to add roadmap item' });
  }
};

export const updateRoadmapItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { itemId } = req.params;
    const {
      plannedDate,
      completedDate,
      estimatedCost,
      actualCost,
      priority,
      status,
      notes,
    } = req.body;

    // Verify ownership through roadmap
    const item = await prisma.roadmapItem.findUnique({
      where: { id: itemId },
      include: {
        roadmap: true,
      },
    });

    if (!item || item.roadmap.userId !== req.user.id) {
      res.status(404).json({ error: 'Roadmap item not found' });
      return;
    }

    const updatedItem = await prisma.roadmapItem.update({
      where: { id: itemId },
      data: {
        plannedDate: plannedDate ? new Date(plannedDate) : undefined,
        completedDate: completedDate ? new Date(completedDate) : undefined,
        estimatedCost,
        actualCost,
        priority,
        status,
        notes,
      },
      include: {
        solution: true,
      },
    });

    res.json({ item: updatedItem });
  } catch (error) {
    console.error('Update roadmap item error:', error);
    res.status(500).json({ error: 'Failed to update roadmap item' });
  }
};

export const deleteRoadmapItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { itemId } = req.params;

    // Verify ownership through roadmap
    const item = await prisma.roadmapItem.findUnique({
      where: { id: itemId },
      include: {
        roadmap: true,
      },
    });

    if (!item || item.roadmap.userId !== req.user.id) {
      res.status(404).json({ error: 'Roadmap item not found' });
      return;
    }

    await prisma.roadmapItem.delete({
      where: { id: itemId },
    });

    res.json({ message: 'Roadmap item deleted successfully' });
  } catch (error) {
    console.error('Delete roadmap item error:', error);
    res.status(500).json({ error: 'Failed to delete roadmap item' });
  }
};
