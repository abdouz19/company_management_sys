import { Router, Request, Response, NextFunction } from 'express';
import { MemberService } from '../../services/MemberService';
import { onlyFounderOrGM } from '../../middleware/roleCheck';
import { responseBuilder } from '../../utils/response';

const router = Router();

/**
 * @route   GET /api/members
 * @desc    List all members
 * @access  Authenticated
 */
router.get(
    '/',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const members = await MemberService.listMembers();
            return res.json(responseBuilder.success(members, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   GET /api/members/:id
 * @desc    Get member details
 * @access  Authenticated
 */
router.get(
    '/:id',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const member = await MemberService.getMemberById(req.params.id as string);
            return res.json(responseBuilder.success(member, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   PATCH /api/members/:id
 * @desc    Update member
 * @access  Founder / GM or self
 */
router.patch(
    '/:id',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.params.id as string;
            const isSelf = req.user?.userId === userId;
            const isAdmin = req.user?.role === 'Founder' || req.user?.role === 'General Manager';

            if (!isSelf && !isAdmin) {
                const error = new Error('Insufficient permissions');
                (error as any).status = 403;
                throw error;
            }

            // Restrict role/department updates to admins only
            const updateData = { ...req.body };
            if (!isAdmin) {
                delete updateData.role;
                delete updateData.departmentId;
            }

            const result = await MemberService.updateMember(userId, updateData, req.user?.role || 'Worker');
            return res.json(responseBuilder.success(result, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   DELETE /api/members/:id
 * @desc    Delete member
 * @access  Founder / GM only
 */
router.delete(
    '/:id',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            await MemberService.deleteMember(req.params.id as string);
            return res.json(responseBuilder.success(null, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

export default router;
