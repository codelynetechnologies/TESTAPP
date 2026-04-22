import { StatusCodes } from "http-status-codes";
import ApiError from "../utils/ApiError.js";

export function validateRequest({ body, params, query }) {
  return (req, _res, next) => {
    if (body) {
      const message = body(req.body);
      if (message) {
        throw new ApiError(StatusCodes.BAD_REQUEST, message);
      }
    }

    if (params) {
      const message = params(req.params);
      if (message) {
        throw new ApiError(StatusCodes.BAD_REQUEST, message);
      }
    }

    if (query) {
      const message = query(req.query);
      if (message) {
        throw new ApiError(StatusCodes.BAD_REQUEST, message);
      }
    }

    next();
  };
}
