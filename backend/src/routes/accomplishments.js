import { Router } from 'express';
import db from '../config/firebase.js';
import { collection, getDocs } from 'firebase/firestore';

const router = Router();

// GET /api/accomplishments
router.get('/', async (req, res) => {
  try {
    const snapshot = await getDocs(collection(db, 'Accomplishments'));
    const accomplishments = [];
    snapshot.forEach(doc => {
      accomplishments.push({ id: doc.id, ...doc.data() });
    });
    accomplishments.sort((a, b) => {
      const orderDiff = (a.order ?? 99) - (b.order ?? 99);
      if (orderDiff !== 0) return orderDiff;
      if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
      return 0;
    });
    res.json(accomplishments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
