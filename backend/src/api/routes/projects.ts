import { Router, Request, Response, NextFunction } from 'express';
import { ProjectService } from '../../services/ProjectService';
import { onlyFounderOrGM, onlyGM } from '../../middleware/roleCheck';
import { validationSchemas } from '../../schemas/validation';
import { responseBuilder } from '../../utils/response';

const router = Router();

/**
 * @route   GET /api/projects
 * @desc    List all projects
 * @access  Authenticated
 */
router.get(
    '/',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const status = req.query.status as string;
            const projects = await ProjectService.listProjects(
                req.user?.userId,
                req.user?.role,
                status
            );
            return res.json(responseBuilder.success(projects, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   GET /api/projects/:id
 * @desc    Get project details
 * @access  Authenticated
 */
router.get(
    '/:id',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const project = await ProjectService.getProjectById(req.params.id as string);
            return res.json(responseBuilder.success(project, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   POST /api/projects
 * @desc    Create new project
 * @access  Founder / GM only
 */
router.post(
    '/',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value } = validationSchemas.createProject.validate(req.body);
            if (error) {
                const validationError = new Error('Validation failed');
                (validationError as any).status = 400;
                (validationError as any).details = error.details;
                return next(validationError);
            }

            const project = await ProjectService.createProject(value);
            return res.status(201).json(responseBuilder.success(project, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   PATCH /api/projects/:id
 * @desc    Update project
 * @access  Founder / GM only
 */
router.patch(
    '/:id',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value } = validationSchemas.updateProject.validate(req.body);
            if (error) {
                const validationError = new Error('Validation failed');
                (validationError as any).status = 400;
                (validationError as any).details = error.details;
                return next(validationError);
            }

            const project = await ProjectService.updateProject(req.params.id as string, value);
            return res.json(responseBuilder.success(project, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   DELETE /api/projects/:id
 * @desc    Delete project
 * @access  Founder / GM only
 */
router.delete(
    '/:id',
    onlyFounderOrGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            await ProjectService.deleteProject(req.params.id as string);
            return res.json(responseBuilder.success(null, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);


/**
 * @route   GET /api/projects/:id/detail
 * @desc    Get project detail with populated members and venture lead info
 * @access  Authenticated
 */
router.get(
    '/:id/detail',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const detail = await ProjectService.getProjectDetail(req.params.id);
            return res.json(responseBuilder.success(detail, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   PATCH /api/projects/:id/venture-lead
 * @desc    Assign or change the Venture Lead for a project
 * @access  General Manager only
 */
router.patch(
    '/:id/venture-lead',
    onlyGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { error, value } = validationSchemas.assignVentureLead.validate(req.body);
            if (error) {
                const validationError = new Error(error.details[0].message);
                (validationError as any).status = 400;
                return next(validationError);
            }
            const detail = await ProjectService.assignVentureLead(req.params.id, value.ventureleadId ?? null);
            return res.json(responseBuilder.success(detail, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   DELETE /api/projects/:id/venture-lead
 * @desc    Remove the Venture Lead designation from a project
 * @access  General Manager only
 */
router.delete(
    '/:id/venture-lead',
    onlyGM,
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const detail = await ProjectService.assignVentureLead(req.params.id, null);
            return res.json(responseBuilder.success(detail, req.requestId || 'unknown'));
        } catch (err) {
            return next(err);
        }
    }
);

export default router;
