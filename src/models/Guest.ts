import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IGuest extends Document {
  weddingId: Types.ObjectId;
  name: string;
  side: 'Groom' | 'Bride' | 'Mutual';
  headcount: number;
  phone: string;
  address: string;
  status: 'Pending' | 'Card Printed' | 'Invited' | 'Confirmed' | 'Declined';
  events: string[];
  notes: string;
  rsvpCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IGuest>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    name: { type: String, required: true, trim: true },
    side: { type: String, enum: ['Groom', 'Bride', 'Mutual'], default: 'Mutual' },
    headcount: { type: Number, default: 1, min: 1 },
    phone: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Card Printed', 'Invited', 'Confirmed', 'Declined'],
      default: 'Pending',
    },
    events: { type: [String], default: ['Shadi'] },
    notes: { type: String, default: '', trim: true },
    rsvpCode: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true }
);

const Guest: Model<IGuest> = mongoose.models.Guest || mongoose.model<IGuest>('Guest', GuestSchema);
export default Guest;
