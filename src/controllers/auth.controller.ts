import type {Request , Response} from 'express'
import * as AuthModel from '../models/auth.model.js'
import { validationResult } from 'express-validator';


export const auth_login_get = (request :Request , response : Response)=>{
    
    response.render('login' );    

}

export const auth_login_post = async(request :Request , response : Response)=>{
    try{
        const {email ,password} = request.body;
        //get user id 
        const userObj = await AuthModel.login(email , password);
        if( !userObj){
           
            response.redirect('/login');
            return;

        }
  
        response.redirect('/');
        
    }
    catch(error){
        console.log('Error in login :',error);
       
        return response.status(500).send('Server Error');   

    }  

}




export const auth_signup_post = async(request :Request , response : Response)=>{
    try{
        const errors = validationResult(request);

       if( !errors.isEmpty()){

           return response.redirect('/signup')   
        }
        const {username , email , password } = request.body;        
        const user = await AuthModel.createNewUser(username , email , password);
        if(user){
            response.redirect('/login');

        }
        else{
          
             response.redirect('/signup');
        }  
    }
    catch(error){
        console.log('Error create new user :',error);
      
        return response.status(500).send('Server Error');   

    } 
    
}

export const auth_signup_get = (request :Request , response : Response)=>{

    response.render('signup' ,);
    
}

export const auth_logout_all= (request :Request , response : Response)=>{


}