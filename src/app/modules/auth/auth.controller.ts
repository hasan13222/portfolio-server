import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { AuthServices } from "./auth.service";
import { sendAuthResponse, sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";

const signup = catchAsync(async (req: Request, res: Response) => {
    const result = await AuthServices.createUserIntoDB(req.body);
    // `delete` on a mongoose document is a no-op; strip the hash from a plain copy.
    const { password: _password, ...data } = result.toObject();
    sendResponse(res, {
      status: StatusCodes.CREATED,
      message: 'User registered successfully',
      data: data,
    });
  });
  
  const login = catchAsync(async (req, res) => {
    const result = await AuthServices.loginAuth(req.body);
    const { token, user } = result;
    
    sendAuthResponse(res, {
      status: StatusCodes.OK,
      token,
      message: 'User Logged In successfully',
      data: user,
    });
  });


  export const authController = {
    signup,
    login
  }
  