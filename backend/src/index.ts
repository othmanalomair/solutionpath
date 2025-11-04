import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import infrastructureRoutes from './routes/infrastructure.routes';
import solutionRoutes from './routes/solution.routes';
import recommendationRoutes from './routes/recommendation.routes';
import roadmapRoutes from './routes/roadmap.routes';
import userRoutes from './routes/user.routes';
import plantRoutes from './routes/plant.routes';
import unitRoutes from './routes/unit.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'SolutionPath API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/infrastructures', infrastructureRoutes);
app.use('/api/solutions', solutionRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plants', plantRoutes);
app.use('/api/units', unitRoutes);

app.get('/api', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to SolutionPath API' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});

export default app;
