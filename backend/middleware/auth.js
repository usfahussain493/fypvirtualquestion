import jwt from "jsonwebtoken";
// import user from "../middleware/auth.js";

const secret = "test";

// const auth = async (req, res, next) => {
//   try {
//     const token = req.headers.authorization.split(" ")[1];
//     const isCustomAuth = token.length < 500;
//     let decodedData;
//     if (token && isCustomAuth) {
//       decodedData = jwt.verify(token, secret);
//       req.userId = decodedData?.id;
//     }
//     next();
//   } catch (error) {
//     console.log(error);
//   }
// };

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ message: "No token" });

    const token = authHeader.split(" ")[1];

    const isCustomAuth = token.length < 500;

    let decodedData;

    if (token && isCustomAuth) {
      decodedData = jwt.verify(token, secret);
      req.userId = decodedData?.id;
    }

    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Invalid token" });
  }
};

export default auth;
