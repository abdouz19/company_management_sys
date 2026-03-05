import { User } from '../models/User';
import { Department } from '../models/Department';
import { passwordUtils } from '../utils/password';
import { jwtUtils } from '../utils/jwt';
import { SignupRequest, SignupResponse, LoginRequest, LoginResponse } from '../types/auth';
import mongoose from 'mongoose';

export class AuthService {
    /**
     * Register a new user
     */
    static async signup(data: SignupRequest): Promise<SignupResponse> {
        let { name, email, password, departmentId } = data;

        // If departmentId is provided and NOT a valid ObjectId, assume it's a department name
        if (departmentId && !mongoose.Types.ObjectId.isValid(departmentId)) {
            const department = await Department.findOne({ name: departmentId });
            if (department) {
                departmentId = department._id.toString();
            } else {
                // If it's not a name either, set to null to avoid CastError
                departmentId = undefined;
            }
        }

        // Check if email already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            const error = new Error('Email already registered');
            (error as any).status = 409;
            (error as any).code = 'EMAIL_ALREADY_EXISTS';
            throw error;
        }

        // Hash password
        const passwordHash = await passwordUtils.hash(password);

        // Create user with default 'Worker' role
        const user = new User({
            name,
            email: email.toLowerCase(),
            passwordHash,
            role: 'Worker',
            departmentId: departmentId || null,
        });

        await user.save();

        return {
            userId: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role as any,
            departmentId: user.departmentId ? user.departmentId.toString() : undefined,
            createdAt: user.createdAt.toISOString(),
        };
    }

    /**
     * Authenticate a user and return a token
     */
    static async login(data: LoginRequest): Promise<LoginResponse> {
        const { email, password } = data;

        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            const error = new Error('Invalid credentials');
            (error as any).status = 401;
            (error as any).code = 'INVALID_CREDENTIALS';
            throw error;
        }

        // Compare passwords
        const isMatch = await passwordUtils.compare(password, user.passwordHash);
        if (!isMatch) {
            const error = new Error('Invalid credentials');
            (error as any).status = 401;
            (error as any).code = 'INVALID_CREDENTIALS';
            throw error;
        }

        // Generate token
        const token = jwtUtils.sign({
            userId: user._id.toString(),
            role: user.role,
            departmentId: user.departmentId?.toString(),
        });

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        return {
            accessToken: token,
            expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
            user: {
                userId: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role as any,
                departmentId: user.departmentId ? user.departmentId.toString() : undefined,
            },
        };
    }
}
