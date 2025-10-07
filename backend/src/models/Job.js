import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: true },
    company: { type: String, required: true, index: true },
    location: { type: String, index: true },
    description: { type: String },
    url: { type: String, required: true },
    source: { type: String, required: true, index: true },
    employmentType: { type: String },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    currency: { type: String },
    remote: { type: Boolean, default: false },
    skills: [{ type: String, index: true }],
    postedAt: { type: Date, index: true },
    externalId: { type: String, index: true },
    normalizedHash: { type: String, index: true, unique: true },
  },
  { timestamps: true }
);

JobSchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });

export const Job = mongoose.model('Job', JobSchema);

