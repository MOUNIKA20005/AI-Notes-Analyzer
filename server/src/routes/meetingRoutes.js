import express from 'express';
import multer from 'multer';
import {
  createMeeting,
  deleteMeeting,
  getMeetingById,
  getMeetings,
  updateMeeting
} from '../controllers/meetingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);

router.get('/', getMeetings);
router.post('/', upload.single('file'), createMeeting);
router.get('/:id', getMeetingById);
router.put('/:id', upload.single('file'), updateMeeting);
router.delete('/:id', deleteMeeting);

export default router;
