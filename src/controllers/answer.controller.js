import createHttpError from 'http-errors';
import Joi from 'joi';
import { Answer } from '../models/Answer.js';
import { Checklist } from '../models/Checklist.js';
import { Order } from '../models/Order.js';

function buildDynamicSchema(checklist) {
  const shape = {};
  for (const q of checklist.questions) {
    let s = null;
    switch (q.type) {
      case 'BOOLEAN': s = Joi.boolean(); break;
      case 'DROPDOWN': s = Joi.string().valid(...q.options); break;
      case 'MULTI_SELECT': s = Joi.array().items(Joi.string().valid(...q.options)).min(1); break;
      case 'TEXT': s = Joi.string().allow(''); break;
      case 'IMAGE':
        if (q.multiple) {
          s = Joi.array().items(Joi.string()).min(1);
        } else {
          s = Joi.string();
        }
        break;
    }
    s = q.required ? s.required() : s.optional();
    shape[q.key] = s;
  }
  return Joi.object(shape);
}

export const submitAnswer = async (req, res, next) => {
  try {
    let user = req.user.sub;
    console.log("user", user);
    const { orderId } = req.params;
    const order = await Order.findById(orderId);
    if (!order) throw createHttpError(404, 'Order not found');
    if (!order.checklistId) throw createHttpError(400, 'Order has no linked checklist');
    const checklist = await Checklist.findById(order.checklistId);
    console.log("checklist", checklist);
    if (!checklist) throw createHttpError(404, 'Checklist not found');

    const body = { ...req.body };
    if (Array.isArray(req.files)) {
      for (const f of req.files) {
        if (body[f.fieldname]) {
          if (Array.isArray(body[f.fieldname])) {
            body[f.fieldname].push(`/uploads/${f.filename}`);
          } else {
            body[f.fieldname] = [body[f.fieldname], `/uploads/${f.filename}`];
          }
        } else {
          body[f.fieldname] = checklist.questions.find(q => q.key === f.fieldname && q.multiple)
            ? [`/uploads/${f.filename}`] 
            : `/uploads/${f.filename}`;
        }
      }
    }



    const schema = buildDynamicSchema(checklist);
    const { error, value } = schema.validate(body, { abortEarly: false });
    if (error) throw createHttpError(422, error.message);


    const entries = Object.entries(value).map(([key, val]) => ({ key, value: val }));

    let doc = await Answer.findOne({ orderId: order._id });
    if (doc) {
      doc.entries = entries;
      doc.snapshotChecklist = checklist.toObject();
      doc.checklistId = checklist._id;
      doc.createdBy = user;
      await doc.save();
      res.status(200).json({
        status: 200,
        message: "Answer updated successfully",
        data: doc,
      });
    } else {
      doc = await Answer.create({
        orderId: order._id,
        checklistId: checklist._id,
        snapshotChecklist: checklist.toObject(),
        createdBy: user,
        entries,
      });
      res.status(201).json({
        status: 201,
        message: "Answer submitted successfully",
        data: doc,
      });
    }
  } catch (e) { next(e); }
};

export const getAnswersForOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const items = await Answer.find({ orderId }).sort({ createdAt: -1 });
    res.status(200).json({
      status: 200,
      message: "Answers fetched successfully",
      data: items
    });
  } catch (e) { next(e); }
};


