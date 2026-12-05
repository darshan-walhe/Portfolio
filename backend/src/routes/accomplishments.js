import { Router } from 'express';
import db from '../config/firebase.js';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';

const router = Router();

// GET /api/accomplishments
router.get('/', async (req, res) => {
  try {
    const snapshot = await getDocs(collection(db, 'Accomplishments'));
    const accomplishments = [];
    snapshot.forEach(d => {
      accomplishments.push({ id: d.id, ...d.data() });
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

// GET /api/accomplishments/:id - single accomplishment/certificate for public share links
router.get('/:id', async (req, res) => {
  try {
    const docSnap = await getDoc(doc(db, 'Accomplishments', req.params.id));
    if (!docSnap.exists()) {
      return res.status(404).json({ error: 'Accomplishment not found' });
    }
    res.json({ id: docSnap.id, ...docSnap.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/accomplishments/:id/image - streams raw certificate image directly
router.get('/:id/image', async (req, res) => {
  try {
    const docSnap = await getDoc(doc(db, 'Accomplishments', req.params.id));
    if (!docSnap.exists()) {
      return res.status(404).json({ error: 'Accomplishment not found' });
    }

    const { certificateImage, title } = docSnap.data();
    if (!certificateImage) {
      return res.status(404).json({ error: 'No certificate image uploaded for this item' });
    }

    if (/^https?:\/\//i.test(certificateImage)) {
      return res.redirect(certificateImage);
    }

    const match = certificateImage.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid certificate image format' });
    }

    const mimeType = match[1];
    const ext = mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    const safeSlug = (title || 'certificate')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'certificate';

    const disposition = req.query.download === '1' ? 'attachment' : 'inline';
    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': `${disposition}; filename="${safeSlug}-certificate.${ext}"`,
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=3600',
    });
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
