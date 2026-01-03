
import type {Request , Response ,NextFunction} from 'express'
import mongoose  from 'mongoose';
import * as httpStatusText from '../utils/httpStatusText.js'

export const validateObjectId = (objId : string) => (request :Request , response : Response , next : NextFunction) =>{
    const id = request.params[objId];
    if(!id || ! mongoose.Types.ObjectId.isValid(id)){
        return response.status(400).json({status: httpStatusText.FAIL  ,data : {message : 'Invalid ID format'}});

    }
    next();
}