import type { Request, Response } from "express";
import { profileService } from "./profile.service";
import sendResponse from "../../utils/sencResponse";

const createProfile = async (req: Request, res:Response)=>{
try {
    const result = await profileService.createProfileIntoDB(req.body);

     sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Profile Created successfully!!",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
//      res.status(201).json({
//       success: true,
//       message: ,
//       data: result.rows[0],
//     });
// } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//       error: error,
//     });
  }
}

export const profileContoller ={
    createProfile
}