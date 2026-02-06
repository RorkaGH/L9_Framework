const {
  getAllCars,
  getCarById,
  createCar,
  updateCar,
  patchCar,
  deleteCar,
} = require('../data/carsRepository');

module.exports = function registerCarRoutes(app) {
  app.get('/cars', (req, res) => {
    try {
      const cars = getAllCars();
      res.json(cars);
    } catch (err) {
      res.status(500).json({ error: 'Failed to read cars', details: String(err.message || err) });
    }
  });

  app.get('/cars/:id', (req, res) => {
    try {
      const car = getCarById(req.params.id);
      if (!car) {
        return res.status(404).json({ error: 'Car not found' });
      }
      res.json(car);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to read car', details: String(err.message || err) });
    }
  });

  app.post('/cars', (req, res) => {
    try {
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: 'Body is required to create car' });
      }

      const created = createCar(req.body);
      res.status(201).json(created);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to create car', details: String(err.message || err) });
    }
  });

  app.put('/cars/:id', (req, res) => {
    try {
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: 'Body is required to update car' });
      }

      const updated = updateCar(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Car not found' });
      }
      res.json(updated);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to update car', details: String(err.message || err) });
    }
  });

  app.patch('/cars/:id', (req, res) => {
    try {
      const patched = patchCar(req.params.id, req.body || {});
      if (!patched) {
        return res.status(404).json({ error: 'Car not found' });
      }
      res.json(patched);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to patch car', details: String(err.message || err) });
    }
  });

  app.delete('/cars/:id', (req, res) => {
    try {
      const ok = deleteCar(req.params.id);
      if (!ok) {
        return res.status(404).json({ error: 'Car not found' });
      }
      res.status(204).send();
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to delete car', details: String(err.message || err) });
    }
  });
};

