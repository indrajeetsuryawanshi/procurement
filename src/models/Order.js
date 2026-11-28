import mongoose from 'mongoose';
const { Schema } = mongoose;


const OrderSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    procurementManagerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    inspectionManagerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    checklistId: { type: Schema.Types.ObjectId, ref: 'Checklist', default: null },
    status: { type: String, enum: ['CREATED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'], default: 'CREATED' },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', OrderSchema);


