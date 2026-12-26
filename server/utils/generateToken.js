
import jwt from "jsonwebtoken";

const generateToken = (
    userId,
    tokenVersion = 0
) => {
    return jwt.sign(
        {
            id: userId,
            tokenVersion
        },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1d",
            issuer: "placementos-api",
            audience: "placementos-client"
        }
    );
};

export default generateToken;
