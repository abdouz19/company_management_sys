import { Router, Request, Response, NextFunction } from 'express';
import { SprintService } from '../../services/SprintService';
import { onlyFounderOrGM } from '../../middleware/roleCheck';
import { validationSchemas } from '../../schemas/validation';
import { responseBuilder } from '../../utils/response';

const router = Router({ mergeParams: true }); // mergeParams to access :projectId from parent

/**
 * @route   GET /api/projects/:projectId/sprints
 * @desc    List all sprints for a project
 * @access  Authenticated
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const sprints = await SprintService.listSprints(req.params.projectId);
        return res.json(responseBuilder.success(sprints, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

/**
 * @route   GET /api/projects/:projectId/sprints/active
 * @desc    Get the active sprint for a project
 * @access  Authenticated
 */
router.get('/active', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const sprint = await SprintService.getActiveSprint(req.params.projectId);
        return res.json(responseBuilder.success(sprint, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

/**
 * @route   POST /api/projects/:projectId/sprints
 * @desc    Create a new sprint for a project
 * @access  Founder / GM only
 */
router.post('/', onlyFounderOrGM, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error, value } = validationSchemas.createSprint.validate(req.body);
        if (error) {
            const validationError = new Error('Validation failed');
            (validationError as any).status = 400;
            (validationError as any).details = error.details;
            return next(validationError);
        }

        const sprint = await SprintService.createSprint(
            req.params.projectId,
            value,
            req.user!.userId
        );
        return res.status(201).json(responseBuilder.success(sprint, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

/**
 * @route   PATCH /api/projects/:projectId/sprints/:sprintId/close
 * @desc    Close an active sprint
 * @access  Founder / GM only
 */
router.patch('/:sprintId/close', onlyFounderOrGM, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const sprint = await SprintService.closeSprint(req.params.sprintId);
        return res.json(responseBuilder.success(sprint, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

export default router;
