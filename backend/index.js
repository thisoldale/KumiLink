const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const projectsRouter = require('./routes/projects');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
