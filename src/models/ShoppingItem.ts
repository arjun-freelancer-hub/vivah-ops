import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IShoppingItem extends Document {
  weddingId: Types.ObjectId;
  item: string;
  category: string;
  quantity: string;
  source: string;
  buyer: string;
  status: 'To Buy' | 'Ordered' | 'Picked Up';
  notes: string;
}

const ShoppingItemSchema = new Schema<IShoppingItem>(
  {
    weddingId: { type: Schema.Types.ObjectId, ref: 'Wedding', required: true, index: true },
    item: { type: String, required: true, trim: true },
    category: { type: String, default: 'Rituals/Puja', trim: true },
    quantity: { type: String, default: '1', trim: true },
    source: { type: String, default: '', trim: true },
    buyer: { type: String, default: '', trim: true },
    status: { type: String, enum: ['To Buy', 'Ordered', 'Picked Up'], default: 'To Buy' },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const ShoppingItem: Model<IShoppingItem> =
  mongoose.models.ShoppingItem || mongoose.model<IShoppingItem>('ShoppingItem', ShoppingItemSchema);
export default ShoppingItem;
