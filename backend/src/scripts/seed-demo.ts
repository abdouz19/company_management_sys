import mongoose from 'mongoose';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { Project } from '../models/Project';
import { Sprint } from '../models/Sprint';
import { Task, TaskStatus } from '../models/Task';
import { passwordUtils } from '../utils/password';

const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/company_platform';

async function seedDemo(): Promise<void> {
    try {
        await mongoose.connect(DATABASE_URL);
        console.log('Connected to database');

        // ── 1. Departments ──────────────────────────────────────────────────────
        let depts = await Department.find({});
        if (depts.length === 0) {
            await Department.insertMany([
                { name: 'Backend' },
                { name: 'Frontend' },
                { name: 'Mobile' },
                { name: 'AI' },
                { name: 'Business' },
                { name: 'Design' },
            ]);
            depts = await Department.find({});
            console.log('Departments created');
        }
        const deptMap: Record<string, mongoose.Types.ObjectId> = {};
        for (const d of depts) deptMap[d.name] = d._id as mongoose.Types.ObjectId;

        // ── 2. Users ────────────────────────────────────────────────────────────
        const password = await passwordUtils.hash('Password123');

        const upsertUser = async (data: {
            name: string;
            email: string;
            role: 'Founder' | 'General Manager' | 'Worker';
            departmentId?: mongoose.Types.ObjectId;
        }) => {
            const existing = await User.findOne({ email: data.email });
            if (existing) return existing;
            const user = new User({ ...data, passwordHash: password });
            await user.save();
            console.log(`Created user: ${data.email}`);
            return user;
        };

        const founder = await upsertUser({
            name: 'Alex Founder',
            email: 'founder@company.com',
            role: 'Founder',
        });

        const gm = await upsertUser({
            name: 'Sam Manager',
            email: 'gm@company.com',
            role: 'General Manager',
        });

        const alice = await upsertUser({
            name: 'Alice Chen',
            email: 'alice@company.com',
            role: 'Worker',
            departmentId: deptMap['Frontend'],
        });

        const bob = await upsertUser({
            name: 'Bob Kline',
            email: 'bob@company.com',
            role: 'Worker',
            departmentId: deptMap['Backend'],
        });

        const charlie = await upsertUser({
            name: 'Charlie Addo',
            email: 'charlie@company.com',
            role: 'Worker',
            departmentId: deptMap['Design'],
        });

        const diana = await upsertUser({
            name: 'Diana Vo',
            email: 'diana@company.com',
            role: 'Worker',
            departmentId: deptMap['AI'],
        });

        const workers = [alice, bob, charlie, diana];

        // ── 3. Ensure demo projects exist ───────────────────────────────────────
        const upsertProject = async (data: {
            name: string;
            description: string;
            status: 'planning' | 'active' | 'completed';
            progress: number;
            memberIds: mongoose.Types.ObjectId[];
        }) => {
            const existing = await Project.findOne({ name: data.name });
            if (existing) return existing;
            const project = new Project(data);
            await project.save();
            console.log(`Created project: ${data.name}`);
            return project;
        };

        await upsertProject({
            name: 'Platform Redesign',
            description: 'Full overhaul of the company platform UI and backend architecture.',
            status: 'active',
            progress: 35,
            memberIds: workers.map(w => w._id as mongoose.Types.ObjectId),
        });

        const lma360 = await upsertProject({
            name: 'LMA360',
            description: 'LMA360 — the flagship product initiative owned by the Founder.',
            status: 'active',
            progress: 20,
            memberIds: workers.map(w => w._id as mongoose.Types.ObjectId),
        });

        // Set ownedProjectId on founder to LMA360
        await User.updateOne(
            { _id: founder._id },
            { ownedProjectId: lma360._id }
        );
        console.log('Set ownedProjectId on founder → LMA360');

        await upsertProject({
            name: 'Mobile App v2',
            description: 'Rebuild the mobile application with improved performance and new features.',
            status: 'active',
            progress: 60,
            memberIds: [alice, bob, diana].map(w => w._id as mongoose.Types.ObjectId),
        });

        await upsertProject({
            name: 'Marketing Dashboard',
            description: 'Analytics dashboard for the business and marketing teams.',
            status: 'planning',
            progress: 0,
            memberIds: [charlie._id as mongoose.Types.ObjectId],
        });

        // ── 4. For EVERY project: ensure workers are members + active sprint ────
        const allProjects = await Project.find({});
        console.log(`\nProcessing ${allProjects.length} projects...`);

        for (const project of allProjects) {
            const projectId = project._id as mongoose.Types.ObjectId;

            // Add seeded workers as members if not already
            const memberSet = new Set(project.memberIds.map(id => id.toString()));
            let membersAdded = false;
            for (const worker of workers) {
                const wid = (worker._id as mongoose.Types.ObjectId).toString();
                if (!memberSet.has(wid)) {
                    project.memberIds.push(worker._id as mongoose.Types.ObjectId);
                    membersAdded = true;
                }
            }
            if (membersAdded) {
                await project.save();
                console.log(`  [${project.name}] Added workers as members`);
            }

            // Skip if already has an active sprint
            const existingActive = await Sprint.findOne({ projectId, status: 'active' });
            if (existingActive) {
                console.log(`  [${project.name}] Already has active sprint — skipping`);
                continue;
            }

            // Create a closed sprint (Sprint 1)
            const sprint1Start = new Date('2026-02-17');
            const sprint1End = new Date('2026-02-24');
            const closedSprint = await Sprint.create({
                projectId,
                name: 'Sprint 1',
                startDate: sprint1Start,
                endDate: sprint1End,
                status: 'closed',
                createdBy: founder._id as mongoose.Types.ObjectId,
            });
            console.log(`  [${project.name}] Created Sprint 1 (closed)`);

            // Seed 2 tasks for closed sprint
            await Task.create([
                {
                    projectId,
                    sprintId: closedSprint._id,
                    createdBy: alice._id,
                    assignedTo: alice._id,
                    departmentId: deptMap['Frontend'],
                    title: 'Initial UI scaffolding',
                    description: 'Set up the base component library and routing.',
                    status: TaskStatus.DONE,
                },
                {
                    projectId,
                    sprintId: closedSprint._id,
                    createdBy: bob._id,
                    assignedTo: bob._id,
                    departmentId: deptMap['Backend'],
                    title: 'Set up project repository and CI',
                    description: 'Configure GitHub Actions and environment variables.',
                    status: TaskStatus.DONE,
                },
            ]);

            // Create an active sprint (Sprint 2)
            const sprint2Start = new Date('2026-02-24');
            const sprint2End = new Date('2026-03-03');
            const activeSprint = await Sprint.create({
                projectId,
                name: 'Sprint 2',
                startDate: sprint2Start,
                endDate: sprint2End,
                status: 'active',
                createdBy: gm._id as mongoose.Types.ObjectId,
            });
            console.log(`  [${project.name}] Created Sprint 2 (active)`);

            // Seed tasks across all departments with varied statuses
            await Task.create([
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: alice._id,
                    assignedTo: alice._id,
                    departmentId: deptMap['Frontend'],
                    title: 'Build responsive layout',
                    description: 'Ensure all pages work across mobile and desktop breakpoints.',
                    status: TaskStatus.IN_PROGRESS,
                },
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: alice._id,
                    assignedTo: alice._id,
                    departmentId: deptMap['Frontend'],
                    title: 'Implement form validation',
                    description: 'Add client-side validation with clear error messages.',
                    status: TaskStatus.TODO,
                },
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: bob._id,
                    assignedTo: bob._id,
                    departmentId: deptMap['Backend'],
                    title: 'Write API documentation',
                    description: 'Document all endpoints using OpenAPI/Swagger format.',
                    status: TaskStatus.IN_REVIEW,
                },
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: bob._id,
                    assignedTo: bob._id,
                    departmentId: deptMap['Backend'],
                    title: 'Optimise database queries',
                    description: 'Add indexes and review slow query logs.',
                    status: TaskStatus.TODO,
                },
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: charlie._id,
                    assignedTo: charlie._id,
                    departmentId: deptMap['Design'],
                    title: 'Create component design tokens',
                    description: 'Define colour, spacing, and typography tokens in Figma.',
                    status: TaskStatus.DONE,
                },
                {
                    projectId,
                    sprintId: activeSprint._id,
                    createdBy: diana._id,
                    assignedTo: diana._id,
                    departmentId: deptMap['AI'],
                    title: 'Evaluate ML model options',
                    description: 'Compare accuracy and latency of candidate models.',
                    status: TaskStatus.IN_PROGRESS,
                },
            ]);
            console.log(`  [${project.name}] Created 6 tasks for Sprint 2`);
        }

        console.log('\nDemo seed complete!');
        console.log('─────────────────────────────────────────');
        console.log('Login credentials (password: Password123)');
        console.log('  Founder : founder@company.com');
        console.log('  GM      : gm@company.com');
        console.log('  Worker  : alice@company.com  (Frontend)');
        console.log('  Worker  : bob@company.com    (Backend)');
        console.log('  Worker  : charlie@company.com (Design)');
        console.log('  Worker  : diana@company.com  (AI)');
        console.log('─────────────────────────────────────────');
        console.log('Note: founder@company.com password is "FounderPassword123"');
        console.log('      if the account was created by the original seed script.');
        console.log('─────────────────────────────────────────');

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Seed failed:', error instanceof Error ? error.message : error);
        await mongoose.disconnect();
        process.exit(1);
    }
}

seedDemo();
