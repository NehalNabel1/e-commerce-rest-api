import express from 'express'
import type { Request , Response , NextFunction}  from 'express'

import path from 'path'
import dotenv from 'dotenv'
import cors from 'cors'


import {productRouter} from './routes/products.routes.js'
import {authRouter} from './routes/auth.routes.js'
import {cartRouter} from './routes/cart.routes.js'
import {orderRouter} from './routes/order.routes.js'
import {adminRouter} from './routes/admin.routes.js'
import {setIsAdmin} from './middleware/setIsAdmin.js'
import {setIsUser} from './middleware/setIsUser.js'

import mongoose from 'mongoose'
import * as httpStatusText from './utils/httpStatusText.js'
import type {AppErrorType} from './types/error.types.js'

import jwt from 'jsonwebtoken'
import { request } from 'http'
const app = express();

dotenv.config({ path: path.join(process.cwd(), '.env') });

const DB_URL = process.env.DB_URL;
if(! DB_URL){
    throw new Error('DB_URL is not defined in .env');
}

 mongoose.connect(DB_URL)
 .then(()=> console.log('connected to db'))
 .catch(err => console.log('Error connected to db:', err));


//Set port number
const port = process.env.PORT || 3000;
// Apply the middleware globally
app.use(express.urlencoded({extended :true}));
app.use(express.json());
app.use(cors());
app.use(setIsUser);
app.use(setIsAdmin);

//routers

app.use('/',authRouter);
app.use('/api/products',productRouter);
app.use('/cart',cartRouter);
app.use('/order',orderRouter);
app.use('/admin',adminRouter);

const accessTokenSecert = process.env.ACCESS_TOKEN_SECRET;
if(!accessTokenSecert){
    throw new Error('JWT secret not configured');
}
app.post('/api/login' , (request : Request , response : Response , next : NextFunction)=>{
    const user = { email : request.body.email };
    const accessToken = jwt.sign(user , accessTokenSecert , {expiresIn : '15m'});
    response.status(200).json({accessToken : accessToken});
})

const authenticateToken = (request : Request , response : Response , next : NextFunction)=>{
    const authHeader = request.headers['authorization'];
    const token = authHeader &&authHeader.split(' ')[1];
    if(!token )  return response.status(401).json({msg : 'token not exist'});
    jwt.verify(token ,accessTokenSecert , (err , user)=>{
        if (err) return response.status(401).json({msg : 'secret not match'});
        request.user = user;
        next();
    } )
} 
app.post('/api/cart' , authenticateToken ,(request : Request , response : Response , next : NextFunction)=>{
   response.status(200).json({msg : 'user is verifed for cart'});
})



app.get('/not-admin',(request : Request , response : Response , next : NextFunction) =>{
    response.status(500).json({msg : 'not-admin'});
   

})

app.get('/error',(request : Request , response : Response , next : NextFunction) =>{
    response.status(403).json({msg : 'error'});   

})


app.use((request : Request , response : Response , next : NextFunction)=>{   
    response.status(404).json({status: httpStatusText.ERROR ,message : 'This resource is not available'});
})
//global error handling
app.use((error :unknown ,request : Request , response : Response , next : NextFunction)=>{
    console.error('Error :',error);
    const err = error as AppErrorType;
    
    return response.status(err.statusCode ?? 500).json({status: err.statusText ?? httpStatusText.ERROR ,
        message : err.message ??  'Internal Server Error' , 
        code : err.statusCode ?? 500 ,
        errors :err.errors , data: null});     
})

app.listen(port, ()=>{
    console.log("listening");
})

