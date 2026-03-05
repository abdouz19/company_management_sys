import { Router, Request, Response, NextFunction } from 'express';
import { onlyGM } from '../../middleware/roleCheck';
import { InsightsService } from '../../services/InsightsService';
import { responseBuilder } from '../../utils/response';

const router = Router();

// GET /api/insights/members?projectId=&departmentId=
router.get('/members', onlyGM, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
        const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId : undefined;
        const rows = await InsightsService.getMemberInsights({ projectId, departmentId });
        res.json(responseBuilder.success(rows, req.requestId));
    } catch (err) {
        next(err);
    }
});

export default router;
