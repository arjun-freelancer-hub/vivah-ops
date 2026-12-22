import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IExpense extends Document {
  weddingId: Types.ObjectId;
  category: string;
  vendor: string;
  bookedBy: string;
  totalCost: number;
  paidAmount: number;
  notes: string;
  receiptUrl?: string;
  receiptName?: string;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    category: { type: String, default: 'Venue', trim: true },
    vendor: { type: String, required: true, trim: true },
    bookedBy: { type: String, default: '', trim: true },
    totalCost: { type: Number, default: 0, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '', trim: true },
    receiptUrl: { type: String, default: '', trim: true },
    receiptName: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);
export default Expense;
