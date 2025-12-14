import { Request, Response, NextFunction, RequestHandler } from "express";

const asyncHandler = <ReqType extends Request = Request>(
  fn: (req: ReqType, res: Response, next: NextFunction) => Promise<any>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req as ReqType, res, next)).catch(next);
  };
};

export default asyncHandler;
