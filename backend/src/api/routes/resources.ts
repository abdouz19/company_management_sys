import { Router, Request, Response, NextFunction } from 'express';
import { ResourceService } from '../../services/ResourceService';
import { validationSchemas } from '../../schemas/validation';
import { responseBuilder } from '../../utils/response';

const router = Router();

// GET /api/projects/:projectId/resources
router.get('/:projectId/resources', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const resources = await ResourceService.listResources(req.params.projectId, req.user!.userId, req.user!.role);
        res.json(responseBuilder.success(resources, req.requestId));
    } catch (err) {
        next(err);
    }
});

// POST /api/projects/:projectId/resources
router.post('/:projectId/resources', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error, value } = validationSchemas.createResource.validate(req.body, { abortEarly: false });
        if (error) {
            const validationErr = new Error(error.details.map((d) => d.message).join(', ')) as Error & { status: number; code: string };
            validationErr.status = 400;
            validationErr.code = 'VALIDATION_ERROR';
            throw validationErr;
        }
        const resource = await ResourceService.addResource(req.params.projectId, value, req.user!);
        res.status(201).json(responseBuilder.success(resource, req.requestId));
    } catch (err) {
        next(err);
    }
});

// DELETE /api/projects/:projectId/resources/:resourceId
router.delete('/:projectId/resources/:resourceId', async (req: Request, res: Response, next: NextFunction) => {
    try {
        await ResourceService.deleteResource(req.params.projectId, req.params.resourceId, req.user!);
        res.json(responseBuilder.success({ deleted: true }, req.requestId));
    } catch (err) {
        next(err);
    }
});

export default router;
