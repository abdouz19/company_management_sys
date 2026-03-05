import { Router, Request, Response, NextFunction } from 'express';
import { DepartmentService } from '../../services/DepartmentService';
import { onlyFounderOrGM } from '../../middleware/roleCheck';
import { responseBuilder } from '../../utils/response';

const router = Router();

/**
 * @route   GET /api/departments
 * @desc    List all departments with member counts
 * @access  Authenticated (Founder/GM see all, Workers see assigned only)
 */
router.get(
    '/',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const departments = await DepartmentService.listDepartments();

            // Filter for Workers: they only see their own department if assigned
            if (req.user?.role === 'Worker') {
                const userDeptId = req.user.departmentId?.toString();
                const filtered = departments.filter(d => d.id === userDeptId);
                return res.json(responseBuilder.success(filtered, req.requestId || 'unknown'));
            }

            return res.json(responseBuilder.success(departments, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   POST /api/departments/:id/assign
 * @desc    Assign a member to a department
 * @access  Founder / General Manager only
 */
router.post(
    '/:id/assign',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { userId } = req.body;
            if (!userId) {
                const error = new Error('User ID is required');
                (error as any).status = 400;
                throw error;
            }

            await DepartmentService.assignMember(req.params.id as string, userId);

            return res.json(responseBuilder.success(null, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   DELETE /api/departments/:id/members/:userId
 * @desc    Unassign a member from a department
 * @access  Founder / General Manager only
 */
router.delete(
    '/:id/members/:userId',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            await DepartmentService.unassignMember(req.params.userId as string);
            return res.json(responseBuilder.success(null, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

export default router;
