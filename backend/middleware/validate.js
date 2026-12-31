import { validationResult } from "express-validator";

// Reject the request with the first message collected by express-validator.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return res.status(400).json({
    success: false,
    error: errors.array()[0].msg,
    statusCode: 400,
  });
};

export default validate;
