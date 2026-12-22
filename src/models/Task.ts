import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITask extends Document {
  weddingId: Types.ObjectId;
  title: string;
  ceremony: string;
  assignee: string;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Not Started' | 'In Progress' | 'Completed';
}

const TaskSchema = new Schema<ITask>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    title: { type: String, required: true, trim: true },
    ceremony: { type: String, default: 'Wedding Day', trim: true },
    assignee: { type: String, default: '', trim: true },
    deadline: { type: String, default: '', trim: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
  },
  { timestamps: true }
);

const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);
export default Task;
