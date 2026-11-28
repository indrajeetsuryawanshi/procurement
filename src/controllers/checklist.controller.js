import { Checklist } from '../models/Checklist.js';
import createHttpError from 'http-errors';

export const createChecklist = async (req, res, next) => {
  try {
    let user=req.user.sub
    if (req.user.role !== 'PROCUREMENT_MANAGER') {
      return res.status(403).json({ message: 'Only Procurement Managers can create checklists.' });
    }
    const checklist = await Checklist.create({ ...req.body, createdBy: user });
    res.status(201).json({
      status: 201,
      message: 'Checklist created successfully',
      data: checklist
    });
  } catch (e) { next(e); }
};

export const listChecklists = async (req, res, next) => {
  try {
    // let filter = {};
    // if (req.user.role !== 'ADMIN') {
    //   filter.createdBy = req.user.sub;
    // }
    const checklists = await Checklist.find();
    res.status(200).json({
      status: 200,
      message: 'Checklists fetched successfully',
      data: checklists
    });
  } catch (e) { next(e); }
};

export const getChecklist = async (req, res, next) => {
  try {
    const doc = await Checklist.findById(req.params.id);
    if (!doc) throw createHttpError(404, 'Checklist not found');

    // const isAdmin = req.user.role === 'ADMIN';
    // const isOwner = doc.createdBy && doc.createdBy.toString() === req.user.sub;

    // if (!isAdmin && !isOwner) {
    //   return res.status(403).json({ message: 'You are not allowed to view this checklist.' });
    // }

   return  res.status(200).json({
      status: 200,
      message: 'Checklist fetched successfully',
      data: doc
    });
  } catch (e) { next(e); }
};

export const updateChecklist = async (req, res, next) => {
  try {
    const checklist = await Checklist.findById(req.params.id);
    if (!checklist) throw createHttpError(404, 'Checklist not found');

    const isAdmin = req.user.role === 'ADMIN';
    const isOwner = checklist.createdBy && checklist.createdBy.toString() === req.user.sub;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You are not allowed to update this checklist.' });
    }

    const doc = await Checklist.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({
      status: 200,
      message: 'Checklist updated successfully',
      data: doc
    });
  } catch (e) { next(e); }
};

export const deleteChecklist = async (req, res, next) => {
  try {
    const checklist = await Checklist.findById(req.params.id);
    if (!checklist) throw createHttpError(404, 'Checklist not found');

    const isAdmin = req.user.role === 'ADMIN';
    const isOwner = checklist.createdBy && checklist.createdBy.toString() === req.user.sub;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You are not allowed to delete this checklist.' });
    }

    await Checklist.findByIdAndDelete(req.params.id);
    res.status(200).json({
      status: 200,
      message: 'Checklist deleted successfully'
    });
  } catch (e) { next(e); }
};
