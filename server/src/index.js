require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');

const rolesRouter = require('./routes/roles');
const quizRouter = require('./routes/quiz');
const roadmapRouter = require('./routes/roadmap');
const discussionsRouter = require('./routes/discussions');
const searchRouter = require('./routes/search');
const analyticsRouter = require('./routes/analytics');
const integrationRouter = require('./routes/integration');
const recommendationsRouter = require('./routes/recommendations');
const metricsRouter = require('./routes/metrics');
const authRouter = require('./routes/auth');
const careerPathRouter = require('./routes/careerPath');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRouter);
app.use('/api/roles', rolesRouter);
app.use('/api/quiz', quizRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/discussions', discussionsRouter);
app.use('/api/search', searchRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/integration', integrationRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/career-path', careerPathRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

async function start() {
  await connectDB();
  await connectRedis();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch(console.error);

module.exports = app;
