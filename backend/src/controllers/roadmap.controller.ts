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
            unit: {
              include: {
                plant: true,
              },
            },
          },
          orderBy: [
            { year: 'asc' },
            { quarter: 'asc' },
          ],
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
      unitId,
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
        unitId,
        plannedDate: new Date(plannedDate),
        estimatedCost,
        priority: priority || 3,
        notes,
        quarter: quarter || Math.ceil(new Date(plannedDate).getMonth() / 3) + 1,
        year: year || new Date(plannedDate).getFullYear(),
      },
      include: {
        solution: true,
        unit: {
          include: {
            plant: true,
          },
        },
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
      year,
      quarter,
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
        year,
        quarter,
      },
      include: {
        solution: true,
        unit: {
          include: {
            plant: true,
          },
        },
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

// Add solution to unit's roadmap (creates default roadmap if needed)
export const addSolutionToUnitRoadmap = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const {
      unitId,
      solutionId,
      year,
      quarter,
      notes,
    } = req.body;

    if (!unitId || !solutionId || !year || !quarter) {
      res.status(400).json({ error: 'unitId, solutionId, year, and quarter are required' });
      return;
    }

    // Verify unit ownership
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        plant: {
          userId: req.user.id,
        },
      },
      include: {
        plant: true,
      },
    });

    if (!unit) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    // Find or create default roadmap
    let roadmap = await prisma.roadmap.findFirst({
      where: {
        userId: req.user.id,
        name: '5-Year Technology Roadmap',
      },
    });

    if (!roadmap) {
      roadmap = await prisma.roadmap.create({
        data: {
          name: '5-Year Technology Roadmap',
          description: 'Default 5-year technology implementation roadmap',
          startDate: new Date('2026-01-01'),
          endDate: new Date('2030-12-31'),
          userId: req.user.id,
          status: 'DRAFT',
        },
      });
    }

    // Calculate planned date based on quarter and year
    const month = (quarter - 1) * 3; // Q1=0, Q2=3, Q3=6, Q4=9
    const plannedDate = new Date(year, month, 1);

    // Create roadmap item
    const item = await prisma.roadmapItem.create({
      data: {
        roadmapId: roadmap.id,
        solutionId,
        unitId,
        plannedDate,
        quarter,
        year,
        notes,
        priority: 3,
      },
      include: {
        solution: true,
        unit: {
          include: {
            plant: true,
          },
        },
      },
    });

    res.status(201).json({ item });
  } catch (error) {
    console.error('Add solution to unit roadmap error:', error);
    res.status(500).json({ error: 'Failed to add solution to roadmap' });
  }
};
