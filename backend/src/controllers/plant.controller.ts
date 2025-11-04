import { Request, Response } from 'express';
import prisma from '../config/database';

export const getAllPlants = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const plants = await prisma.plant.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        units: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        _count: {
          select: {
            units: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ plants });
  } catch (error) {
    console.error('Get plants error:', error);
    res.status(500).json({ error: 'Failed to fetch plants' });
  }
};

export const getPlantById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const plant = await prisma.plant.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
      include: {
        units: {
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
        },
      },
    });

    if (!plant) {
      res.status(404).json({ error: 'Plant not found' });
      return;
    }

    res.json({ plant });
  } catch (error) {
    console.error('Get plant error:', error);
    res.status(500).json({ error: 'Failed to fetch plant' });
  }
};

export const createPlant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { name, description } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Plant name is required' });
      return;
    }

    const plant = await prisma.plant.create({
      data: {
        name,
        description,
        userId: req.user.id,
      },
    });

    res.status(201).json({ plant });
  } catch (error) {
    console.error('Create plant error:', error);
    res.status(500).json({ error: 'Failed to create plant' });
  }
};

export const updatePlant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { name, description } = req.body;

    const existing = await prisma.plant.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Plant not found' });
      return;
    }

    const plant = await prisma.plant.update({
      where: { id },
      data: {
        name,
        description,
      },
    });

    res.json({ plant });
  } catch (error) {
    console.error('Update plant error:', error);
    res.status(500).json({ error: 'Failed to update plant' });
  }
};

export const deletePlant = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const existing = await prisma.plant.findFirst({
      where: {
        id,
        userId: req.user.id,
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Plant not found' });
      return;
    }

    await prisma.plant.delete({
      where: { id },
    });

    res.json({ message: 'Plant deleted successfully' });
  } catch (error) {
    console.error('Delete plant error:', error);
    res.status(500).json({ error: 'Failed to delete plant' });
  }
};
