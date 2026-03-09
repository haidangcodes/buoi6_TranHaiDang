let jwt = require('jsonwebtoken')
let userController = require("../controllers/users");
module.exports = {
    checkLogin: function (req, res, next) {
        try {
            let token;
            if (req.cookies.token) {
                token = req.cookies.token
            }
            else {
                let authorizationToken = req.headers.authorization;
                if (!authorizationToken.startsWith("Bearer")) {
                    res.status(403).send({
                        message: "ban chua dang nhap"
                    })
                    return;
                }
                token = authorizationToken.split(' ')[1];
            }
            let result = jwt.verify(token, 'HUTECH');
            if (result.exp > Date.now()) {
                req.userId = result.id;
                next();
            } else {
                res.status(403).send({
                    message: "ban chua dang nhap"
                })
            }
        } catch (error) {
            res.status(403).send({
                message: "ban chua dang nhap"
            })
            return;
        }
    },
    checkRole: function (...requiredRole) {
        return async function (req, res, next) {
            let userId = req.userId;
            let getUser = await userController.FindByID(userId);
            let roleName = getUser.role.name;
            
            // Admin có đủ quyền hạn
            if (roleName === "ADMIN") {
                next();
                return;
            }
            
            // Mod chỉ có quyền ReadAll (GET)
            if (roleName === "MODERATOR") {
                if (req.method === "GET") {
                    next();
                    return;
                } else {
                    res.status(403).send({
                        message: "ban khong co quyen"
                    })
                    return;
                }
            }
            
            // Các role khác không có quyền
            if (requiredRole.includes(roleName)) {
                next()
            } else {
                res.status(403).send({
                    message: "ban khong co quyen"
                })
            }
        }
    }
}