import mongoose from 'mongoose';
const { Schema } = mongoose;

const AnswerEntrySchema = new Schema(
  {
    key: { type: String, required: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const AnswerSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    checklistId: { type: Schema.Types.ObjectId, ref: 'Checklist', required: true },
    snapshotChecklist: { type: Schema.Types.Mixed, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    entries: { type: [AnswerEntrySchema], default: [] },
  },
  { timestamps: true }
);

export const Answer = mongoose.model('Answer', AnswerSchema);


