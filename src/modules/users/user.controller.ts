import type { Request, Response } from "express";
import { userService } from "./user.service";
import sendResponse from "../../utils/sencResponse";

const createUser = async (req: Request, res: Response) => {
  //console.log(req.body);
  try {
    const result = await userService.createUserIntoDB(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User created!!",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  
  }
};
const getAllUsers = async (req: Request, res: Response) => {
  console.log("From Controller", req.user);
  try {
    const result = await userService.getAllUsersFromDB();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Users retrived successfully!!",
      data: result.rows,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
const getUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await userService.getUserFromDB(id as string);
    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "User Not found!!",
      });
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User retrived successfully!!",
      data: result.rows[0],
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await userService.updateUserFromDB(req.body, id as string);
    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "User Not found!!",
      });
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User Info Updated successfully!!",
      data: result.rows[0],
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await userService.deleteUserFromDB(id as string);
    if (result.rowCount === 0) {
      return sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "User Not found!!",
      });
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "User Deleted Successfully!!",
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
export const userController = {
  createUser,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser
};
