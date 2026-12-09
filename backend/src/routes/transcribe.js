import { Router } from 'express';
import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { transcribe } from '../controllers/transcribeController.js';

const router = Router();

router.post('/', verifyFirebaseToken, uploadVideo.single('video'), transcribe);

export default router;
