import createHttpError from 'http-errors';
import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { signJwt } from '../utils/jwt.js';
import { Roles } from '../types/roles.js';


export const register = async (req, res, next) => {
  try {
    let { name, email, phone, password, role } = req.body;

         let managerId=req.body
         managerId=null

    if (email) {
      const exists = await User.findOne({ email });
      if (exists) {
        return res.status(409).json({ status: 409, message: 'Email already in use' });
      }
    }
    if (phone) {
      const exists = await User.findOne({ phone });
      if (exists) {
        return res.status(409).json({ status: 409, message: 'Phone already in use' });
      }
    }

    const requester = req.user;

    if (!requester) {
      return res.status(403).json({ status: 403, message: 'Not allowed' });
    }

    if (requester.role === Roles.ADMIN) {
      if (![Roles.PROCUREMENT_MANAGER, Roles.INSPECTION_MANAGER, Roles.CLIENT].includes(role)) {
        return res.status(403).json({ status: 403, message: 'Admin can only create procurement manager, inspection manager, or client' });
      }

      if (role === Roles.INSPECTION_MANAGER) {
        // if (managerId) {
        //   if (!managerId.match(/^[0-9a-fA-F]{24}$/)) {
        //     return res.status(400).json({ status: 400, message: 'managerId must be a valid ObjectId' });
        //   }
        //   const pm = await User.findOne({ _id: managerId, role: Roles.PROCUREMENT_MANAGER });
        //   if (!pm) {
        //     return res.status(400).json({ status: 400, message: 'Assign only under procurement manager' });
        //   }
        // } else {
        //   managerId = requester.sub;
        // }
        managerId = requester.sub;

      }

      if (role === Roles.CLIENT) {
        managerId = requester.sub;

      }
    }
    else if (requester.role === Roles.PROCUREMENT_MANAGER) {
      if (![Roles.INSPECTION_MANAGER, Roles.CLIENT].includes(role)) {
        return res.status(403).json({ status: 403, message: 'Procurement manager can only create inspection manager or client' });
      }

      if (role === Roles.INSPECTION_MANAGER) {

        let exists = null;
        if (email) exists = await User.findOne({ email, role: Roles.INSPECTION_MANAGER });
        if (!exists && phone) exists = await User.findOne({ phone, role: Roles.INSPECTION_MANAGER });
        if (exists) {
          return res.status(409).json({ status: 409, message: 'Inspection manager already present Please contact admin.' });
        }
        managerId = requester.sub;

      }
      if (role === Roles.CLIENT) {
        managerId = requester.sub;

      }
    }
    else {
      return res.status(403).json({ status: 403, message: 'Not allowed' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      managerId
    });

    res.status(201).json({
      status: 201,
      message: 'User registered successfully',
      id: user._id,
      role: user.role
    });
  } catch (e) {
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    let user = null;

    if (identifier.includes('@')) {
      user = await User.findOne({ email: identifier, password: password });
      if (!user) {
        return next(createHttpError(401, 'Invalid credentials'));
      }
      if (user.role === Roles.INSPECTION_MANAGER) {
        return next(createHttpError(400, 'You need to login through mobile because you are an inspection manager'));
      }
      if (![Roles.ADMIN, Roles.CLIENT, Roles.PROCUREMENT_MANAGER].includes(user.role)) {
        return next(createHttpError(401, 'Invalid credentials'));
      }
    } else {
      user = await User.findOne({ phone: identifier, password: password });
      if (!user || user.role !== Roles.INSPECTION_MANAGER) {
        return next(createHttpError(401, 'Invalid credentials'));
      }
    }

    const token = signJwt({ sub: user._id.toString(), role: user.role });
    res.json({
      status: 200,
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (e) {
    next(e);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const requestingUser = req.user;
    let users;

    if (requestingUser.role === Roles.ADMIN) {
      users = await User.find().select('-password');
    } else if (requestingUser.role === Roles.PROCUREMENT_MANAGER) {
      users = await User.find({ managerId: requestingUser.sub }).select('-password');
    } else {
      return res.status(403).json({ status: 403, message: 'You are not allowed to view users.' });
    }

    res.status(200).json({
      status: 200,
      message: 'Users fetched successfully',
      data: users
    });
  } catch (e) {
    next(e);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const requestingUser = req.user;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ status: 404, message: 'User not found' });
    }

    if (requestingUser.role === Roles.ADMIN) {
    } else if (requestingUser.role === Roles.PROCUREMENT_MANAGER) {
      if (!user.managerId || user.managerId.toString() !== requestingUser.sub) {
        return res.status(403).json({ status: 403, message: 'You are not allowed to view this user.' });
      }
    } else {
      return res.status(403).json({ status: 403, message: 'You are not allowed to view this user.' });
    }

    res.status(200).json({
      status: 200,
      message: 'User fetched successfully',
      data: user
    });
  } catch (e) {
    next(e);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, managerId } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (role !== undefined) updateData.role = role;
    if (managerId !== undefined) updateData.managerId = managerId;
    if (password !== undefined) updateData.password = password;

    if (email) {
      const exists = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (exists) {
        return res.status(409).json({ status: 409, message: 'Email already in use' });
      }
    }
    if (phone) {
      const exists = await User.findOne({ phone, _id: { $ne: req.params.id } });
      if (exists) {
        return res.status(409).json({ status: 409, message: 'Phone already in use' });
      }
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select('-password');
    if (!user) {
      return res.status(404).json({ status: 404, message: 'User not found' });
    }
    res.status(200).json({
      status: 200,
      message: 'User updated successfully',
      data: user
    });
  } catch (e) {
    next(e);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const userToDelete = await User.findById(req.params.id);
    if (!userToDelete) {
      return res.status(404).json({ status: 404, message: 'User not found' });
    }
     
    if (currentUser.role === 'ADMIN') {
      await User.findByIdAndDelete(req.params.id);
      return res.status(200).json({
        status: 200,
        message: 'User deleted successfully'
      });
    } else if (
      currentUser.role === 'PROCUREMENT_MANAGER' &&
      userToDelete.managerId &&
      userToDelete.managerId.toString() === currentUser.sub
    ) {
      await User.findByIdAndDelete(req.params.id);
      return res.status(200).json({
        status: 200,
        message: 'User deleted successfully'
      });
    } else {
      return res.status(403).json({ status: 403, message: 'You are not allowed to delete this user.' });
    }
  } catch (e) {
    next(e);
  }
};
