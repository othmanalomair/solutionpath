import { Request, Response } from 'express';
import prisma from '../config/database';

export const getAllSolutions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { category, search } = req.query;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (search && typeof search === 'string') {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const solutions = await prisma.solution.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ solutions });
  } catch (error) {
    console.error('Get solutions error:', error);
    res.status(500).json({ error: 'Failed to fetch solutions' });
  }
};

export const getSolutionById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const solution = await prisma.solution.findUnique({
      where: { id },
      include: {
        relatedFrom: {
          include: {
            related: true,
          },
        },
      },
    });

    if (!solution) {
      res.status(404).json({ error: 'Solution not found' });
      return;
    }

    res.json({ solution });
  } catch (error) {
    console.error('Get solution error:', error);
    res.status(500).json({ error: 'Failed to fetch solution' });
  }
};

export const createSolution = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, description, category, tags, features, pricing } = req.body;

    if (!name || !category) {
      res.status(400).json({ error: 'Name and category are required' });
      return;
    }

    const solution = await prisma.solution.create({
      data: {
        name,
        description,
        category,
        tags: tags || [],
        features,
        pricing,
      },
    });

    res.status(201).json({ solution });
  } catch (error) {
    console.error('Create solution error:', error);
    res.status(500).json({ error: 'Failed to create solution' });
  }
};

export const updateSolution = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, category, tags, features, pricing } = req.body;

    const solution = await prisma.solution.update({
      where: { id },
      data: {
        name,
        description,
        category,
        tags,
        features,
        pricing,
      },
    });

    res.json({ solution });
  } catch (error) {
    console.error('Update solution error:', error);
    res.status(500).json({ error: 'Failed to update solution' });
  }
};

export const deleteSolution = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.solution.delete({
      where: { id },
    });

    res.json({ message: 'Solution deleted successfully' });
  } catch (error) {
    console.error('Delete solution error:', error);
    res.status(500).json({ error: 'Failed to delete solution' });
  }
};

export const addSolutionRelationship = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { solutionId, relatedId, relationshipType, strength, description } =
      req.body;

    if (!solutionId || !relatedId || !relationshipType) {
      res.status(400).json({
        error: 'solutionId, relatedId, and relationshipType are required',
      });
      return;
    }

    const relationship = await prisma.solutionRelationship.create({
      data: {
        solutionId,
        relatedId,
        relationshipType,
        strength: strength || 5,
        description,
      },
      include: {
        solution: true,
        related: true,
      },
    });

    res.status(201).json({ relationship });
  } catch (error) {
    console.error('Add relationship error:', error);
    res.status(500).json({ error: 'Failed to add solution relationship' });
  }
};
