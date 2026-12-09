import { Router } from 'express';
import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { exportVideo } from '../controllers/exportController.js';

const router = Router();

router.post('/', verifyFirebaseToken, uploadVideo.single('video'), exportVideo);

export default router;
