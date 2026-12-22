import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import type { MemberRole } from './Wedding';

export interface IWorkspaceInvite extends Document {
  weddingId: Types.ObjectId;
  email: string;
  role: Exclude<MemberRole, 'owner'>;
  token: string;
  invitedBy: Types.ObjectId;
  status: 'pending' | 'accepted' | 'revoked';
  expiresAt: Date;
  createdAt: Date;
}

const WorkspaceInviteSchema = new Schema<IWorkspaceInvite>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: ['planner', 'family', 'viewer'], default: 'family' },
    token: { type: String, required: true, unique: true, index: true },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'revoked'], default: 'pending' },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

const WorkspaceInvite: Model<IWorkspaceInvite> =
  mongoose.models.WorkspaceInvite ||
  mongoose.model<IWorkspaceInvite>('WorkspaceInvite', WorkspaceInviteSchema);
export default WorkspaceInvite;
