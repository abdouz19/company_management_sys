import { Router, Request, Response, NextFunction } from 'express';
import { TaskService } from '../../services/TaskService';
import { validationSchemas } from '../../schemas/validation';
import { responseBuilder } from '../../utils/response';

// Sprint-scoped task router: mounted at /api/sprints/:sprintId/tasks
export const sprintTaskRouter = Router({ mergeParams: true });

/**
 * @route   GET /api/sprints/:sprintId/tasks
 * @desc    Get sprint board — all tasks grouped by department
 * @access  Authenticated
 */
sprintTaskRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const departmentId = req.query.departmentId as string | undefined;
        const board = await TaskService.getSprintBoard(req.params.sprintId, departmentId);
        return res.json(responseBuilder.success(board, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

/**
 * @route   POST /api/sprints/:sprintId/tasks
 * @desc    Create a task in the active sprint
 * @access  Authenticated
 */
sprintTaskRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error, value } = validationSchemas.createTask.validate(req.body);
        if (error) {
            const validationError = new Error('Validation failed');
            (validationError as any).status = 400;
            (validationError as any).details = error.details;
            return next(validationError);
        }

        const task = await TaskService.createTask(req.params.sprintId, value, req.user!);
        return res.status(201).json(responseBuilder.success(task, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

// Individual task router: mounted at /api/tasks
export const taskRouter = Router();

/**
 * @route   GET /api/tasks/:taskId
 * @desc    Get a single task by ID
 * @access  Authenticated
 */
taskRouter.get('/:taskId', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const task = await TaskService.getTaskById(req.params.taskId);
        return res.json(responseBuilder.success(task, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});

/**
 * @route   PATCH /api/tasks/:taskId
 * @desc    Update task status and/or title/description
 * @access  Authenticated (field-level auth enforced in TaskService)
 */
taskRouter.patch('/:taskId', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error, value } = validationSchemas.updateTask.validate(req.body);
        if (error) {
            const validationError = new Error('Validation failed');
            (validationError as any).status = 400;
            (validationError as any).details = error.details;
            return next(validationError);
        }

        const task = await TaskService.updateTask(req.params.taskId, value, req.user!);
        return res.json(responseBuilder.success(task, req.requestId || 'unknown'));
    } catch (err) {
        return next(err);
    }
});
