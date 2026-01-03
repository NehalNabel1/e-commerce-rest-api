import type {Request , Response} from 'express'
import { validationResult } from 'express-validator';
import * as ProductModel from '../models/products.model.js'
import * as OrderModel from '../models/orders.model.js'
import path from 'path';
import * as cloudinary from '../utils/cloudinary.js'
import fs from 'fs'
export const admin_addProducts_get = async(request :Request , response : Response) =>{
    try{



    }
    catch(error){

        return response.status(500).send('Server Error');   

    }  

}

export const admin_addProducts_post= async(request :Request , response : Response) =>{
    try{
        
        const errors = validationResult(request);
        
        if(!errors.isEmpty()){

            return response.redirect('/admin/add');
        }
        //1. Validation
        if(!request.file){
            return;
           
        }

        
        //2. Get the path to the image 
        //const imagePath = path.join(__dirname , `../../images/${request.file.path}`);
        const imagePath = request.file.path ;
        //3. Upload to cloudinary 
        const result = await cloudinary.cloudinaryUploadImage(imagePath , 'products');
        //console.log(result);

        const productData = {
            name :  request.body.name,
            price :  request.body.price,
            category :  request.body.category,           
            description :  request.body.description,
            image : { url :result.secure_url  // final HTTPS image URL
                 , publicId : result. public_id  // for deleting later
                 }

        }
        const product = await ProductModel.addProduct(productData);
        if(! product){
            
            return response.redirect('/admin/add');

        }
        //4. remove image from the server
        await fs.promises.unlink(imagePath);
       
        return response.redirect('/admin/add');

    }
    catch(error){
        console.log('Error in login :',error);
       
        return response.status(500).send('Server Error');   

    }  
}

export const admin_manageOrders_get= async(request :Request , response : Response)=>{
        try{

            const orders = await OrderModel.getAllOrders();
            if(!orders || orders.length === 0  ){
                 return response.render('manage-orders' , {   orders :[] } );
            }
           
            return response.render('manage-orders' , { pageTitle : 'Manage Orders' , orders ,  } );
    
        }
    
        catch(error){
            console.log('Error in adding orders :',error);
           
            return response.status(500).send('Server Error');   
    
        }  

}


export const admin_updateOrder_post= async(request :Request , response : Response)=>{
    try{
        const orderId = request.params.orderId as string;
        const status = request.body.status;
        const order = await OrderModel.updateOrderStatus(orderId ,status) ;
        if(! order){
           
            return response.redirect('/admin/orders');

        }
       
        return response.redirect('/admin/orders');


    }

    catch(error){
            console.log('Error in adding orders :',error);
           
            return response.status(500).send('Server Error');   
    
        }  

    
}

export const admin_deleteOrder_post = async(request :Request  ,response :Response)=>{
    try{
        const deletedOrder = await OrderModel.deleteOrder(request.body.orderId);        
        if( !deletedOrder){
            
            return response.redirect('/admin/orders');

        }                
        return response.redirect('/admin/orders');

    }
    catch(error){
        console.log('Error in delete order :',error);
       
        return response.status(500).send('Server Error');   

    }  

}

export const admin_deleteProducts_post= async(request :Request , response : Response) =>{
    try{       
               
        if(!request.body.productId){
           
            return response.redirect('/admin/add');
        }
        const product = await ProductModel.getProductsById(request.body.productId);
       
        if(! product){
           
            return response.redirect('/');

        }
        await cloudinary.cloudinaryRemoveImage(product.image.publicId);
        await ProductModel.deleteProductsById(request.body.productId);
       

       
        return response.redirect('/');

    }
    catch(error){
        console.log('Error in deleting product :',error);
       
        return response.status(500).send('Server Error');   

    }  
}