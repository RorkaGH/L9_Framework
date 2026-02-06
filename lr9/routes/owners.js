const {
  getAllOwners,
  getOwnerById,
  createOwner,
  updateOwner,
  patchOwner,
  deleteOwner,
} = require('../data/ownersRepository');

module.exports = function registerOwnerRoutes(app) {
  app.get('/owners', (req, res) => {
    try {
      const owners = getAllOwners();
      res.json(owners);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to read owners', details: String(err.message || err) });
    }
  });

  app.get('/owners/:id', (req, res) => {
    try {
      const owner = getOwnerById(req.params.id);
      if (!owner) {
        return res.status(404).json({ error: 'Owner not found' });
      }
      res.json(owner);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to read owner', details: String(err.message || err) });
    }
  });

  app.post('/owners', (req, res) => {
    try {
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: 'Body is required to create owner' });
      }

      const created = createOwner(req.body);
      res.status(201).json(created);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to create owner', details: String(err.message || err) });
    }
  });

  app.put('/owners/:id', (req, res) => {
    try {
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: 'Body is required to update owner' });
      }

      const updated = updateOwner(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Owner not found' });
      }
      res.json(updated);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to update owner', details: String(err.message || err) });
    }
  });

  app.patch('/owners/:id', (req, res) => {
    try {
      const patched = patchOwner(req.params.id, req.body || {});
      if (!patched) {
        return res.status(404).json({ error: 'Owner not found' });
      }
      res.json(patched);
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to patch owner', details: String(err.message || err) });
    }
  });

  app.delete('/owners/:id', (req, res) => {
    try {
      const ok = deleteOwner(req.params.id);
      if (!ok) {
        return res.status(404).json({ error: 'Owner not found' });
      }
      res.status(204).send();
    } catch (err) {
      res
        .status(500)
        .json({ error: 'Failed to delete owner', details: String(err.message || err) });
    }
  });
};

