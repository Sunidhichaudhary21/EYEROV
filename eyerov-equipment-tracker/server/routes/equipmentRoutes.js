import { Router } from 'express';
import {
  createEquipment,
  deleteEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
} from '../controllers/equipmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

// All equipment endpoints require an authenticated session
router.use(protect);

router.route('/').get(getAllEquipment).post(createEquipment);

router
  .route('/:id')
  .get(validateObjectId('id'), getEquipmentById)
  .put(validateObjectId('id'), updateEquipment)
  .delete(validateObjectId('id'), deleteEquipment);

export default router;
