import mongoose from 'mongoose';
const { Schema } = mongoose;


const QuestionSchema = new Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['BOOLEAN', 'DROPDOWN', 'MULTI_SELECT', 'TEXT', 'IMAGE'], required: true },
    required: { type: Boolean, default: false },
    options: { type: [String] },
    multiple: { type: Boolean, default: false }, 

  },
  { _id: false }
);

const ChecklistSchema = new Schema(
  {
    name: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questions: { type: [QuestionSchema], default: [] },
  },
  { timestamps: true }
);

export const Checklist = mongoose.model('Checklist', ChecklistSchema);


