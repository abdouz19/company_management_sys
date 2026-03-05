import { Router, Request, Response, NextFunction } from 'express';
import { onlyFounder } from '../../middleware/roleCheck';
import { DashboardService } from '../../services/DashboardService';
import { responseBuilder } from '../../utils/response';

const router = Router();

// GET /api/dashboard — Founder only
router.get('/', onlyFounder, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await DashboardService.getDashboardData(req.user!.userId);
        res.json(responseBuilder.success(data, req.requestId));
    } catch (err) {
        next(err);
    }
});

// GET /api/dashboard/mvp-progress — Founder only
router.get('/mvp-progress', onlyFounder, async (req, res, next) => {
    try {
        const data = await DashboardService.getMVPProgress(req.user!.userId);
        res.json(responseBuilder.success(data, req.requestId));
    } catch (err) {
        next(err);
    }
});

export default router;
