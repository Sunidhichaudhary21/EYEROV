import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Equipment from '../models/Equipment.js';

const SAMPLE_EQUIPMENT = [
  { name: 'EyeROV TUNA #01', type: 'ROV', status: 'Available' },
  { name: 'EyeROV TUNA #02', type: 'ROV', status: 'In Use' },
  { name: 'BlueROV2 Heavy Inspection Unit', type: 'ROV', status: 'Maintenance' },
  { name: 'Multibeam Sonar MBES-400', type: 'Sonar', status: 'Available' },
  { name: 'Side-Scan Sonar Array S3', type: 'Sonar', status: 'In Use' },
  { name: '4K Low-Light Subsea Camera A1', type: 'Camera', status: 'Available' },
  { name: 'Fiber Optic Tether Spool 300m', type: 'Tether', status: 'In Use' },
  { name: 'Hydraulic Manipulator Arm M2', type: 'Manipulator', status: 'Maintenance' },
  { name: 'DVL Navigation Sensor Nav-2', type: 'Sensor', status: 'Available' },
  { name: 'LED Subsea Floodlight Kit L4', type: 'Lighting', status: 'Available' },
];

const seed = async () => {
  await connectDB();

  let inserted = 0;
  let skipped = 0;

  for (const item of SAMPLE_EQUIPMENT) {
    const exists = await Equipment.findOne({
      name: item.name,
      type: item.type,
    }).collation({ locale: 'en', strength: 2 });

    if (exists) {
      skipped += 1;
    } else {
      await Equipment.create(item);
      inserted += 1;
    }
  }

  console.log(`[Seed] Complete. Inserted: ${inserted}, Skipped (already present): ${skipped}`);
  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error('[Seed] Failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
