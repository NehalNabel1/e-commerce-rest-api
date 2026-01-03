
import type {Request , Response ,NextFunction} from 'express'

type AsyncController =(request :Request , response : Response , next : NextFunction) => Promise<any>;

//catches async errors and forwards them to the global error handler
export const asyncWrapper = (fn : AsyncController)=>{
    return (request :Request , response : Response , next : NextFunction)=>{
        fn(request ,response ,next).catch((error : unknown)=>{
            next(error)
        })
      
    }

}