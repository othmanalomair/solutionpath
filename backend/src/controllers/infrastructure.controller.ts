import { Request, Response } from 'express';
import prisma from '../config/database';

export const getAllInfrastructures = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const infrastructures = await prisma.infrastructure.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ infrastructures });
  } catch (error) {
    console.error('Get infrastructures error:', error);
    res.status(500).json({ error: 'Failed to fetch infrastructures' });
  }
};

export const getInfrastructureById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const infrastructure = await prisma.infrastructure.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        roadmaps: {
          select: {
            id: true,
            name: true,
            status: true,
            startDate: true,
            endDate: true,
          },
        },
      },
    });

    if (!infrastructure) {
      res.status(404).json({ error: 'Infrastructure not found' });
      return;
    }

    res.json({ infrastructure });
  } catch (error) {
    console.error('Get infrastructure error:', error);
    res.status(500).json({ error: 'Failed to fetch infrastructure' });
  }
};

export const createInfrastructure = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { name, description, category, tags, details, status } = req.body;

    if (!name || !category) {
      res.status(400).json({ error: 'Name and category are required' });
      return;
    }

    const infrastructure = await prisma.infrastructure.create({
      data: {
        name,
        description,
        category,
        tags: tags || [],
        details,
        status: status || 'ACTIVE',
        userId: req.user.id,
      },
    });

    res.status(201).json({ infrastructure });
  } catch (error) {
    console.error('Create infrastructure error:', error);
    res.status(500).json({ error: 'Failed to create infrastructure' });
  }
};

export const updateInfrastructure = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { name, description, category, tags, details, status } = req.body;

    // Verify ownership
    const existing = await prisma.infrastructure.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Infrastructure not found' });
      return;
    }

    const infrastructure = await prisma.infrastructure.update({
      where: { id },
      data: {
        name,
        description,
        category,
        tags,
        details,
        status,
      },
    });

    res.json({ infrastructure });
  } catch (error) {
    console.error('Update infrastructure error:', error);
    res.status(500).json({ error: 'Failed to update infrastructure' });
  }
};

export const deleteInfrastructure = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.infrastructure.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Infrastructure not found' });
      return;
    }

    await prisma.infrastructure.delete({
      where: { id },
    });

    res.json({ message: 'Infrastructure deleted successfully' });
  } catch (error) {
    console.error('Delete infrastructure error:', error);
    res.status(500).json({ error: 'Failed to delete infrastructure' });
  }
};
