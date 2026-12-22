import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IGift extends Document {
  weddingId: Types.ObjectId;
  recipient: string;
  relation: string;
  giftItem: string;
  occasion: string;
  status: 'Pending' | 'Purchased' | 'Wrapped' | 'Given';
}

const GiftSchema = new Schema<IGift>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    recipient: { type: String, required: true, trim: true },
    relation: { type: String, default: 'Guests', trim: true },
    giftItem: { type: String, required: true, trim: true },
    occasion: { type: String, default: 'Reception', trim: true },
    status: { type: String, enum: ['Pending', 'Purchased', 'Wrapped', 'Given'], default: 'Pending' },
  },
  { timestamps: true }
);

const Gift: Model<IGift> = mongoose.models.Gift || mongoose.model<IGift>('Gift', GiftSchema);
export default Gift;
