import { Request, Response } from 'express';
import prisma from '../config/database';
import { hashPassword } from '../utils/auth';

export const createUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password, firstName, lastName, companyName, role } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      res.status(400).json({ error: 'Email, password, first name, and last name are required' });
      return;
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(400).json({ error: 'User with this email already exists' });
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Determine final role
    const finalRole = role || 'USER';

    // Force Honeywell for ADMIN and MANAGER roles, otherwise use provided value
    const finalCompanyName = (finalRole === 'ADMIN' || finalRole === 'MANAGER')
      ? 'Honeywell'
      : (companyName || undefined);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        companyName: finalCompanyName,
        role: finalRole,
        active: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        companyName: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });

    res.status(201).json({ user });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        companyName: true,
        role: true,
        active: true,
        createdAt: true,
        _count: {
          select: {
            infrastructures: true,
            roadmaps: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const getUserById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        companyName: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
        infrastructures: {
          select: {
            id: true,
            name: true,
            category: true,
            status: true,
          },
        },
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

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

export const updateUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { firstName, lastName, companyName, role, active } = req.body;

    // Force Honeywell for ADMIN and MANAGER roles, otherwise use provided value
    const finalCompanyName = (role === 'ADMIN' || role === 'MANAGER')
      ? 'Honeywell'
      : companyName;

    const user = await prisma.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        companyName: finalCompanyName,
        role,
        active,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        companyName: true,
        role: true,
        active: true,
        updatedAt: true,
      },
    });

    res.json({ user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

export const updateProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { firstName, lastName, password } = req.body;

    const updateData: any = {
      firstName,
      lastName,
    };

    if (password) {
      updateData.password = await hashPassword(password);
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        active: true,
        updatedAt: true,
      },
    });

    res.json({ user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const deleteUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id },
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

export const getPendingApprovals = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const approvals = await prisma.approval.findMany({
      where: {
        OR: [
          { approverId: req.user.id },
          { createdById: req.user.id },
        ],
        status: 'PENDING',
      },
      include: {
        roadmap: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        approver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        requestedAt: 'desc',
      },
    });

    res.json({ approvals });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ error: 'Failed to fetch pending approvals' });
  }
};

export const handleApproval = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { status, comments } = req.body;

    if (!['APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const approval = await prisma.approval.findUnique({
      where: { id },
    });

    if (!approval) {
      res.status(404).json({ error: 'Approval not found' });
      return;
    }

    // Check if user is the approver or creator
    if (
      approval.approverId !== req.user.id &&
      approval.createdById !== req.user.id
    ) {
      res.status(403).json({ error: 'Not authorized to handle this approval' });
      return;
    }

    const updated = await prisma.approval.update({
      where: { id },
      data: {
        status,
        comments,
        respondedAt: new Date(),
      },
      include: {
        roadmap: true,
      },
    });

    // Update roadmap status based on approval
    if (status === 'APPROVED') {
      await prisma.roadmap.update({
        where: { id: updated.roadmapId },
        data: {
          status: 'APPROVED',
        },
      });
    }

    res.json({ approval: updated });
  } catch (error) {
    console.error('Handle approval error:', error);
    res.status(500).json({ error: 'Failed to handle approval' });
  }
};
