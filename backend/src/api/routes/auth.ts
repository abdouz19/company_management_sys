import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from '../../services/AuthService';
import { validationSchemas } from '../../schemas/validation';
import { responseBuilder } from '../../utils/response';

const router = Router();

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new user
 * @access  Public
 */
router.post(
    '/signup',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Validate request body
            const { error, value } = validationSchemas.signup.validate(req.body, {
                abortEarly: false,
            });

            if (error) {
                const validationError = new Error('Validation failed');
                (validationError as any).status = 400;
                (validationError as any).code = 'VALIDATION_ERROR';
                (validationError as any).details = error.details.map((detail) => ({
                    field: detail.path[0],
                    message: detail.message,
                }));
                return next(validationError);
            }

            // Call service
            const result = await AuthService.signup(value);

            // Return success response
            return res.status(201).json(
                responseBuilder.success(result, req.requestId || 'unknown')
            );
        } catch (err) {
            return next(err);
        }
    }
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post(
    '/login',
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Validate request body
            const { error, value } = validationSchemas.login.validate(req.body, {
                abortEarly: false,
            });

            if (error) {
                const validationError = new Error('Validation failed');
                (validationError as any).status = 400;
                (validationError as any).code = 'VALIDATION_ERROR';
                (validationError as any).details = error.details.map((detail) => ({
                    field: detail.path[0],
                    message: detail.message,
                }));
                return next(validationError);
            }

            // Call service
            const result = await AuthService.login(value);

            // Return success response
            return res.status(200).json(
                responseBuilder.success(result, req.requestId || 'unknown')
            );
        } catch (err) {
            return next(err);
        }
    }
);

export default router;
