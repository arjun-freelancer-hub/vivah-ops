import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type MemberRole = 'owner' | 'planner' | 'family' | 'viewer';
export type SaasPlan = 'free' | 'pro' | 'royal';

export interface IWeddingMember {
  userId: Types.ObjectId;
  role: MemberRole;
  joinedAt: Date;
}

export interface IWedding extends Document {
  coupleName: string;
  weddingDate: string;
  city: string;
  totalBudget: number;
  plan: SaasPlan;
  ownerId: Types.ObjectId;
  members: IWeddingMember[];
  createdAt: Date;
  updatedAt: Date;
}

const WeddingMemberSchema = new Schema<IWeddingMember>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'planner', 'family', 'viewer'], default: 'family' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const WeddingSchema = new Schema<IWedding>(
  {
    coupleName: { type: String, required: true, trim: true },
    weddingDate: { type: String, required: true, default: '2027-02-18' },
    city: { type: String, default: 'Patna & Jaipur', trim: true },
    totalBudget: { type: Number, default: 2500000 },
    plan: { type: String, enum: ['free', 'pro', 'royal'], default: 'free' },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    members: { type: [WeddingMemberSchema], default: [] },
  },
  { timestamps: true }
);

WeddingSchema.index({ 'members.userId': 1 });

const Wedding: Model<IWedding> =
  mongoose.models.Wedding || mongoose.model<IWedding>('Wedding', WeddingSchema);
export default Wedding;
