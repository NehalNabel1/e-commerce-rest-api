import type {Request , Response} from 'express'
import { validationResult } from 'express-validator';
import * as CartModel from '../models/cart.model.js'
import { timeStamp } from 'console';



export const cart_add_get = async(request : Request , response :Response) =>{
    try{
       
        response.render('cart' , {UserId : '' });
                
    }

    catch(error){
        console.log('Error in Add item to cart :',error);
        
        return response.status(500).send('Server Error');   

    }  

}

export const cart_add_post= async(request : Request , response :Response)=>{
    try{
        const errors = validationResult(request);
        if(!errors.isEmpty()){
                 
            return response.redirect(request.body.redirectTo);
        }
        const {name , amount , price ,productId} = request.body;
        const item = await CartModel.addNewItem({
            name : name,
            amount : Number(amount) ,
            price : Number(price) ,
            productId :  productId,
            userId  :''
            //timeStamp : new Date().toISOString()
        });
        if(!item){
            console.log('cart error');
            return response.redirect(request.body.redirectTo);
        }
        console.log(item);
        response.redirect('/cart'); 



    }

    catch(error){
        console.log('Error in Add item to cart :',error);
        
        return response.status(500).send('Server Error');   

    }  

}

export const cart_save_post = async(request : Request , response :Response)=>{
    try{
        const errors = validationResult(request);
        
        if( !errors.isEmpty()){
            const errorsArray = errors.array().map(err => ({
                ...err,
                cartId : request.body.cartId
            }))
            //console.log(errorsArray[0]); // this is just an object 
            //console.log(errorsArray); // this is array of objects , so i can run filter on it and access cartId properity
           
            return response.redirect('/cart');
        }
        const resultObj = await CartModel.editItemAmount(request.body.cartId , {
           amount : request.body.amount , 
           timeStamp : Date.now()
        })
        if( resultObj.matchedCount === 0){
            return response.redirect('/error') ;
        }
        return response.redirect('/cart');

    }
    catch(error){
        console.log('Error in save item to cart :',error);
        
        return response.status(500).send('Server Error');   

    } 

}

export const cart_delete_post = async(request : Request , response :Response)=>{
    try{
        const deleteResult = await CartModel.deleteItemFromCart(request.body.cartId);
        if( ! deleteResult){
            return response.redirect('/error') ;      

        }
        return response.redirect('/cart');

    }
    catch(error){
        console.log('Error in delete item from cart :',error);
        
        return response.status(500).send('Server Error');   

    } 

}
export const cart_order_post = async(request : Request , response :Response)=>{
    try{
        const order = await CartModel.getItemByCartId(request.body.cartId);
        if(!order){
            return response.redirect('/error')        ;
        }

        //redirect match the url path not the file.ejs
        return response.redirect('/cart/verify-orders');

    }
    catch(error){
        console.log('Error in delete item from cart :',error);
        
        return response.status(500).send('Server Error');   

    } 
}  

export const cart_all_order_post = async(request : Request , response :Response)=>{
        try{
        const orders = await CartModel.getAllItemsByUserId(request.body.userId);
        if( !orders ||  orders.length === 0){
            return response.status(404).json({message : 'No order found'});         
        }
        const firstOrder = orders[0]!;  // non-null assertion


       
        //redirect match the url path not the file.ejs
        return response.redirect('/cart/verify-orders');

    }
    catch(error){
        console.log('Error in delete item from cart :',error);
       
        return  response.status(500).send('Server Error');   

    } 

}
export const cart_order_get = async(request : Request , response :Response)=>{
    try{
        
        response.render('orders-verification' , {  UserId : ''});

    }
    catch(error){
        console.log('Error in delete item from cart :',error);
       
        return response.status(500).send('Server Error');   

    } 

}