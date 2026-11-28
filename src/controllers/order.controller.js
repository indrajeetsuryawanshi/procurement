import createHttpError from 'http-errors';
import { Order } from '../models/Order.js';

import { User } from '../models/User.js';
import { Checklist } from '../models/Checklist.js';


export const createOrder = async (req, res, next) => {
  try {
    const procurementManagerId = req.user.sub;
    const { title, description, clientId, checklistId, inspectionManagerId } = req.body;

    const client = await User.findById(clientId);
    if (!client) {
      return res.status(404).json({
        status: 'error',
        message: 'Client not found'
      });
    }

    let inspectionManager = null;
    if (inspectionManagerId) {
      inspectionManager = await User.findById(inspectionManagerId);
      if (!inspectionManager) {
        return res.status(404).json({
          status: 'error',
          message: 'Inspection manager not found'
        });
      }
    }

    let checklist = null;
    if (checklistId) {
      checklist = await Checklist.findById(checklistId);
      if (!checklist) {
        return res.status(404).json({
          status: 'error',
          message: 'Checklist not found'
        });
      }
    }

    const data = {
      title,
      description,
      clientId,
      procurementManagerId,
      inspectionManagerId: inspectionManagerId || null,
      checklistId: checklistId ,
      status: 'CREATED'
    };

    const order = await Order.create(data);
    res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: order
    });
  } catch (e) {
    next(e);
  }
};

export const listOrders = async (req, res, next) => {
  try {
    const role = req.user.role;
    const userId = req.user.sub;
    let filter = {};

    if (role === 'PROCUREMENT_MANAGER') {
      filter.procurementManagerId = userId;
    } else if (role === 'INSPECTION_MANAGER') {
      filter.inspectionManagerId = userId;
    } else if (role === 'CLIENT') {
      filter.clientId = userId;
    } else if (role === 'ADMIN') {
      filter = {};
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    const data = orders.map(order => ({
      id: order._id,
      title: order.title,
      description: order.description,
      clientId: order.clientId,
      procurementManagerId: order.procurementManagerId,
      inspectionManagerId: order.inspectionManagerId,
      checklistId: order.checklistId,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }));

    res.status(200).json({
      status: 'success',
      message: 'Orders fetched successfully',
      data
    });
  } catch (e) {
    next(e);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const role = req.user.role;
    const userId = req.user.sub;
    console.log("userId",userId)

    const order = await Order.findById(req.params.id);
    if (!order) throw createHttpError(404, 'Order not found');

    const isAdmin = role === 'ADMIN';
    const isProcurementManager = role === 'PROCUREMENT_MANAGER' && order.procurementManagerId && order.procurementManagerId.toString() === userId;
    const isInspectionManager = role === 'INSPECTION_MANAGER' && order.inspectionManagerId && order.inspectionManagerId.toString() === userId;

    if (!isAdmin && !isProcurementManager && !isInspectionManager) {
      return res.status(403).json({ message: 'You are not allowed to update this order.' });
    }

    const updateData = {};
    if ((isAdmin || isProcurementManager || isInspectionManager) && req.body.status) {
      updateData.status = req.body.status;
    }

    if ((isAdmin || isProcurementManager) && req.body.checklistId !== undefined) {
      updateData.checklistId = req.body.checklistId;
    }
    if (Object.keys(updateData).length === 0) {
      return res.status(403).json({ message: 'You are not allowed to update these fields.' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );
    res.status(200).json({
      status: 'success',
      message: 'Order updated successfully',
      data: updatedOrder
    });
  } catch (e) {
    next(e);
  }
};


export const getOrder = async (req, res, next) => {
  try {
    const user = req.user;
    const order = await Order.findById(req.params.id);
    if (!order) {
      throw createHttpError(404, 'Order not found');
    }

    const isAdmin = user.role === 'ADMIN';
    const isProcurementManager = user.role === 'PROCUREMENT_MANAGER' && order.procurementManagerId && order.procurementManagerId.toString() === user.sub;
    const isInspectionManager = user.role === 'INSPECTION_MANAGER' && order.inspectionManagerId && order.inspectionManagerId.toString() === user.sub;
    const isClient = user.role === 'CLIENT' && order.clientId && order.clientId.toString() === user.sub;

    if (!isAdmin && !isProcurementManager && !isInspectionManager && !isClient) {
      return res.status(403).json({ message: 'You are not allowed to view this order.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Order fetched successfully',
      data: order
    });
  } catch (e) {
    next(e);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const user = req.user;
    const order = await Order.findById(req.params.id);
    if (!order) {
      throw createHttpError(404, 'Order not found');
    }

    const isAdmin = user.role === 'ADMIN';
    const isProcurementManager = user.role === 'PROCUREMENT_MANAGER' && order.procurementManagerId && order.procurementManagerId.toString() === user.sub;

    if (!isAdmin && !isProcurementManager) {
      return res.status(403).json({ message: 'You are not allowed to delete this order.' });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Order deleted successfully'
    });
  } catch (e) {
    next(e);
  }
};

