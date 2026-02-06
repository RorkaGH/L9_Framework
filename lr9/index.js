const createApp = require('./framework/app');
const registerCarRoutes = require('./routes/cars');
const registerOwnerRoutes = require('./routes/owners');

const app = createApp();

// Simple request logger middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

registerCarRoutes(app);
registerOwnerRoutes(app);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (res.writableEnded) return;
  res
    .status(500)
    .json({ error: 'Global error handler', details: String(err.message || err) });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});

