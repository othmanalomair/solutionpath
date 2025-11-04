import { Request, Response } from 'express';
import prisma from '../config/database';

export const getUnitsByPlant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { plantId } = req.params;

    // Verify plant ownership
    const plant = await prisma.plant.findFirst({
      where: {
        id: plantId,
        userId: req.user.id,
      },
    });

    if (!plant) {
      res.status(404).json({ error: 'Plant not found' });
      return;
    }

    const units = await prisma.unit.findMany({
      where: {
        plantId,
      },
      include: {
        _count: {
          select: {
            solutions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    res.json({ units });
  } catch (error) {
    console.error('Get units error:', error);
    res.status(500).json({ error: 'Failed to fetch units' });
  }
};

export const getUnitById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const unit = await prisma.unit.findFirst({
      where: {
        id,
        plant: {
          userId: req.user.id,
        },
      },
      include: {
        plant: {
          select: {
            id: true,
            name: true,
          },
        },
        solutions: {
          include: {
            solution: true,
          },
          orderBy: {
            addedAt: 'desc',
          },
        },
      },
    });

    if (!unit) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    res.json({ unit });
  } catch (error) {
    console.error('Get unit error:', error);
    res.status(500).json({ error: 'Failed to fetch unit' });
  }
};

export const createUnit = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { plantId } = req.params;
    const { name, location, description } = req.body;

    if (!name || !location) {
      res.status(400).json({ error: 'Unit name and location are required' });
      return;
    }

    // Verify plant ownership
    const plant = await prisma.plant.findFirst({
      where: {
        id: plantId,
        userId: req.user.id,
      },
    });

    if (!plant) {
      res.status(404).json({ error: 'Plant not found' });
      return;
    }

    const unit = await prisma.unit.create({
      data: {
        name,
        location,
        description,
        plantId,
      },
    });

    res.status(201).json({ unit });
  } catch (error) {
    console.error('Create unit error:', error);
    res.status(500).json({ error: 'Failed to create unit' });
  }
};

export const updateUnit = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { name, location, description } = req.body;

    // Verify ownership through plant
    const existing = await prisma.unit.findFirst({
      where: {
        id,
        plant: {
          userId: req.user.id,
        },
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    const unit = await prisma.unit.update({
      where: { id },
      data: {
        name,
        location,
        description,
      },
    });

    res.json({ unit });
  } catch (error) {
    console.error('Update unit error:', error);
    res.status(500).json({ error: 'Failed to update unit' });
  }
};

export const deleteUnit = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    // Verify ownership through plant
    const existing = await prisma.unit.findFirst({
      where: {
        id,
        plant: {
          userId: req.user.id,
        },
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    await prisma.unit.delete({
      where: { id },
    });

    res.json({ message: 'Unit deleted successfully' });
  } catch (error) {
    console.error('Delete unit error:', error);
    res.status(500).json({ error: 'Failed to delete unit' });
  }
};

export const addSolutionToUnit = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { unitId } = req.params;
    const { solutionId, notes } = req.body;

    if (!solutionId) {
      res.status(400).json({ error: 'Solution ID is required' });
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
    });

    if (!unit) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    // Check if solution exists
    const solution = await prisma.solution.findUnique({
      where: { id: solutionId },
    });

    if (!solution) {
      res.status(404).json({ error: 'Solution not found' });
      return;
    }

    const unitSolution = await prisma.unitSolution.create({
      data: {
        unitId,
        solutionId,
        notes,
      },
      include: {
        solution: true,
      },
    });

    res.status(201).json({ unitSolution });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'Solution already added to this unit' });
      return;
    }
    console.error('Add solution to unit error:', error);
    res.status(500).json({ error: 'Failed to add solution to unit' });
  }
};

export const removeSolutionFromUnit = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { unitId, solutionId } = req.params;

    // Verify unit ownership
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        plant: {
          userId: req.user.id,
        },
      },
    });

    if (!unit) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    const unitSolution = await prisma.unitSolution.findFirst({
      where: {
        unitId,
        solutionId,
      },
    });

    if (!unitSolution) {
      res.status(404).json({ error: 'Solution not found in this unit' });
      return;
    }

    await prisma.unitSolution.delete({
      where: {
        id: unitSolution.id,
      },
    });

    res.json({ message: 'Solution removed from unit successfully' });
  } catch (error) {
    console.error('Remove solution from unit error:', error);
    res.status(500).json({ error: 'Failed to remove solution from unit' });
  }
};
