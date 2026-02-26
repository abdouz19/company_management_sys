import mongoose from 'mongoose';
import { User } from '../models/User';
import { Department } from '../models/Department';
import { passwordUtils } from '../utils/password';

const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/company_platform';

const PREDEFINED_DEPARTMENTS = [
  'Backend',
  'Frontend',
  'Mobile',
  'AI',
  'Business',
  'Engineering',
  'Design',
];

async function seed(): Promise<void> {
  try {
    // Connect to database
    await mongoose.connect(DATABASE_URL);
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        message: 'Connected to database for seeding',
      })
    );

    // Clear existing data (optional - comment out for production)
    // await User.deleteMany({});
    // await Department.deleteMany({});

    // Create departments
    const departments = await Department.find({});
    if (departments.length === 0) {
      await Department.insertMany(
        PREDEFINED_DEPARTMENTS.map((name) => ({ name }))
      );
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'INFO',
          message: 'Departments created',
          count: PREDEFINED_DEPARTMENTS.length,
        })
      );
    }

    // Create initial Founder user
    const existingFounder = await User.findOne({ role: 'Founder' });
    if (!existingFounder) {
      const passwordHash = await passwordUtils.hash('FounderPassword123');
      const founder = new User({
        name: 'Founder User',
        email: 'founder@company.com',
        passwordHash,
        role: 'Founder',
      });
      await founder.save();
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'INFO',
          message: 'Initial Founder user created',
          email: 'founder@company.com',
        })
      );
    }

    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        message: 'Seed script completed successfully',
      })
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        message: 'Seed script failed',
        error: error instanceof Error ? error.message : String(error),
      })
    );
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Run seed if this is the main module
if (require.main === module) {
  seed();
}

export { seed };
