import { Request, Response } from 'express';
import prisma from '../config/database';

interface RecommendedSolution {
  solution: any;
  score: number;
  reasons: string[];
  relationshipType?: string;
  strength?: number;
}

export const getRecommendations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { infrastructureId } = req.query;

    // Get user's infrastructure
    const infrastructure = infrastructureId
      ? await prisma.infrastructure.findFirst({
          where: {
            id: infrastructureId as string,
            userId: req.user.id,
          },
        })
      : null;

    // Get solutions based on infrastructure category and tags
    let recommendations: RecommendedSolution[] = [];

    if (infrastructure) {
      const solutions = await prisma.solution.findMany({
        where: {
          OR: [
            { category: infrastructure.category },
            { tags: { hasSome: infrastructure.tags } },
          ],
        },
      });

      recommendations = solutions.map((solution) => {
        const reasons: string[] = [];
        let score = 0;

        if (solution.category === infrastructure.category) {
          reasons.push(`Matches your infrastructure category: ${infrastructure.category}`);
          score += 5;
        }

        const matchingTags = solution.tags.filter((tag) =>
          infrastructure.tags.includes(tag)
        );
        if (matchingTags.length > 0) {
          reasons.push(`Relevant tags: ${matchingTags.join(', ')}`);
          score += matchingTags.length * 2;
        }

        return { solution, score, reasons };
      });
    }

    res.json({ recommendations: recommendations.sort((a, b) => b.score - a.score) });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};

export const getRecommendationsBasedOnSelections = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { solutionIds } = req.body;

    if (!solutionIds || !Array.isArray(solutionIds) || solutionIds.length === 0) {
      res.status(400).json({ error: 'solutionIds array is required' });
      return;
    }

    // Get all relationships for selected solutions
    const relationships = await prisma.solutionRelationship.findMany({
      where: {
        solutionId: {
          in: solutionIds,
        },
      },
      include: {
        related: true,
        solution: true,
      },
    });

    // Build recommendation map
    const recommendationMap = new Map<string, RecommendedSolution>();

    for (const rel of relationships) {
      const existing = recommendationMap.get(rel.relatedId);

      const reason = `${rel.relationshipType.toLowerCase().replace('_', ' ')} with ${rel.solution.name}`;
      const typeScore = {
        REQUIRED: 10,
        COMPLEMENTARY: 8,
        UPGRADE: 6,
        ALTERNATIVE: 4,
      }[rel.relationshipType] || 5;

      const score = typeScore + rel.strength;

      if (existing) {
        existing.score += score;
        existing.reasons.push(reason);
      } else {
        recommendationMap.set(rel.relatedId, {
          solution: rel.related,
          score,
          reasons: [reason],
          relationshipType: rel.relationshipType,
        });
      }
    }

    // Filter out already selected solutions
    const recommendations = Array.from(recommendationMap.values())
      .filter((rec) => !solutionIds.includes(rec.solution.id))
      .sort((a, b) => b.score - a.score);

    res.json({
      recommendations,
      message: recommendations.length > 0
        ? `Found ${recommendations.length} recommended solutions based on your selections`
        : 'No additional recommendations found for your current selections'
    });
  } catch (error) {
    console.error('Get recommendations based on selections error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};

export const getComplementarySolutions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { solutionId } = req.params;

    const relationships = await prisma.solutionRelationship.findMany({
      where: {
        solutionId,
        relationshipType: {
          in: ['COMPLEMENTARY', 'REQUIRED'],
        },
      },
      include: {
        related: true,
      },
      orderBy: {
        strength: 'desc',
      },
    });

    const recommendations = relationships.map((rel) => ({
      solution: rel.related,
      relationshipType: rel.relationshipType,
      strength: rel.strength,
      description: rel.description,
    }));

    res.json({ recommendations });
  } catch (error) {
    console.error('Get complementary solutions error:', error);
    res.status(500).json({ error: 'Failed to get complementary solutions' });
  }
};

export const getUnitRecommendations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { unitId } = req.params;

    // Verify unit ownership
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        plant: {
          userId: req.user.id,
        },
      },
      include: {
        solutions: {
          include: {
            solution: true,
          },
        },
        plant: true,
      },
    });

    if (!unit) {
      res.status(404).json({ error: 'Unit not found' });
      return;
    }

    // Get solution IDs already assigned to this unit
    const assignedSolutionIds = unit.solutions.map((us) => us.solutionId);

    if (assignedSolutionIds.length === 0) {
      res.json({
        recommendations: [],
        unit: {
          id: unit.id,
          name: unit.name,
          plantName: unit.plant.name,
        },
        message: 'No solutions assigned yet. Add solutions to get recommendations.',
      });
      return;
    }

    // Get all relationships for assigned solutions
    const relationships = await prisma.solutionRelationship.findMany({
      where: {
        solutionId: {
          in: assignedSolutionIds,
        },
      },
      include: {
        related: true,
        solution: true,
      },
      orderBy: {
        strength: 'desc',
      },
    });

    // Build recommendation map with aggregated scores
    const recommendationMap = new Map<string, RecommendedSolution>();

    for (const rel of relationships) {
      // Skip if already assigned to this unit
      if (assignedSolutionIds.includes(rel.relatedId)) {
        continue;
      }

      const existing = recommendationMap.get(rel.relatedId);

      const reason = `${rel.relationshipType.toLowerCase().replace('_', ' ')} with ${rel.solution.name}`;

      // Score based on relationship type
      const typeScore = {
        REQUIRED: 10,
        COMPLEMENTARY: 8,
        UPGRADE: 6,
        ALTERNATIVE: 4,
      }[rel.relationshipType] || 5;

      const score = typeScore + rel.strength;

      if (existing) {
        existing.score += score;
        existing.reasons.push(reason);
        // Keep the highest strength for display
        if (rel.strength > (existing.strength || 0)) {
          existing.strength = rel.strength;
          existing.relationshipType = rel.relationshipType;
        }
      } else {
        recommendationMap.set(rel.relatedId, {
          solution: rel.related,
          score,
          reasons: [reason],
          relationshipType: rel.relationshipType,
          strength: rel.strength,
        });
      }
    }

    // Sort by score
    const recommendations = Array.from(recommendationMap.values())
      .sort((a, b) => b.score - a.score);

    res.json({
      recommendations,
      unit: {
        id: unit.id,
        name: unit.name,
        plantName: unit.plant.name,
        assignedSolutionsCount: assignedSolutionIds.length,
      },
      message: recommendations.length > 0
        ? `Found ${recommendations.length} recommended solutions for ${unit.name}`
        : 'No additional recommendations found based on current solutions'
    });
  } catch (error) {
    console.error('Get unit recommendations error:', error);
    res.status(500).json({ error: 'Failed to get unit recommendations' });
  }
};
