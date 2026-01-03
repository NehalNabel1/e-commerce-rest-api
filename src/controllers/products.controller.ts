import type {Request , Response , NextFunction} from 'express'
import * as ProductModel from '../models/products.model.js'
import type {Product} from '../types/products.js'
import { validationResult } from 'express-validator';
import * as cloudinary from '../utils/cloudinary.js'
import fs from 'fs'
import * as httpStatusText from '../utils/httpStatusText.js'
import {AppError} from '../utils/error.helper.js'




export const getAllProducts =async(request :Request  ,response :Response , next: NextFunction ) =>{
   
        const limit = Number(request.query.limit)  ?? 10 ;
        const page = Number(request.query.page) ?? 1;
        if(limit <=0 || page <= 0 ){          
            return next(new AppError('Page and limit must be positive numbers' , 400 ,httpStatusText.FAIL ));

        }
        const skip = (page - 1) * limit;
        const products =  await ProductModel.getAllProducts(limit  , skip);
        if(! products || products.length === 0 ){
           
           return next(new AppError('No products found' , 404 ,httpStatusText.FAIL ));
        }
        response.status(200).json({status: httpStatusText.SUCCESS ,data:{products}});      
       
};

export const getProductById  =async(request :Request  ,response :Response ,next: NextFunction) =>{
    
        const id = request.params.productId as string;

        const product = await  ProductModel.getProductsById(id);
        if(!product){
            
            return next(new AppError('No product found' , 404 , httpStatusText.FAIL));
        }
        response.status(200).json({status: httpStatusText.SUCCESS ,data:{product}});  
        
 
};


export const getProductByCategory  =async(request :Request  ,response :Response , next: NextFunction) =>{

        const category = request.params.category ?? '';      
        const limit = Number(request.query.limit) ?? 10 ;
        const page = Number(request.query.page) ?? 1;
        if(limit <=0 || page <= 0 ){
            
            return next(new AppError('Page and limit must be positive numbers' , 400 ,httpStatusText.FAIL ));

        }
        const skip = (page - 1) * limit; 

        const validCategories : string[] =['clothes' ,'books','bags'];
        if(!category || ! validCategories.includes(category)){
            
            return next(new AppError('Wrong category name' , 400 ,httpStatusText.FAIL));
                             
        }     
        const products =  await ProductModel.getProductsByCategory(category , limit , skip); 
        if(!products || products.length === 0){            
           
            return next(new AppError('No products match the category' , 404 ,httpStatusText.FAIL));
        }
        response.status(200).json({status: httpStatusText.SUCCESS ,data:{products}});      
              
};

export const createProduct= async(request :Request , response : Response , next: NextFunction) =>{
    
        
        const errors = validationResult(request);
        
        if(!errors.isEmpty()){

           return next(new AppError('Validation failed', 400 ,httpStatusText.FAIL , errors.array()));
        }
        //1. Validation
        if(!request.file){
           
           return next(new AppError('Data is invalid' , 400 ,httpStatusText.FAIL));
           
        }

        
        //2. Get the path to the image         
        const imagePath = request.file.path ;
        //3. Upload to cloudinary 
        const result = await cloudinary.cloudinaryUploadImage(imagePath , 'products');
        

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
            
            return next(new AppError('Add product failed' , 400 ,httpStatusText.FAIL));

        }
        //4. remove image from the server
        try{
            await fs.promises.unlink(imagePath);
        }
        catch(error){
            console.error('Error deleting local file:' , error);            

        }
        
       
        return response.status(201).json({status: httpStatusText.SUCCESS ,data:{product}});  

 
}


export const deleteProduct= async(request :Request , response : Response , next: NextFunction) =>{
           
        const id = request.params.productId as string;       

        const product = await ProductModel.getProductsById(id);
       
        if(!product){         
            return next(new AppError('No product found' , 404 ,httpStatusText.FAIL));
        }
        if(product.image && product.image.publicId){
            //delete product image from cloudinary
            await cloudinary.cloudinaryRemoveImage(product.image.publicId);

        }

        //delete product info from db
        await ProductModel.deleteProductsById(id);
        response.status(200).json({status: httpStatusText.SUCCESS ,data:null});    
       

}


export const updateProduct= async(request :Request , response : Response , next: NextFunction) =>{
    
        
        const errors = validationResult(request);
        const id = request.params.productId as string;
        if(!errors.isEmpty()){            
            return next(new AppError('Validation failed', 400 ,httpStatusText.FAIL , errors.array()));
        }
        

        if(Object.keys(request.body).length === 0 && !request.file){
            
            return next(new AppError('No updated data provided' , 400 ,httpStatusText.FAIL));
        }
        

        
        let productData = {...request.body}; 
        
        if(request.file){
            //1. Get opld product
            const existingProduct = await  ProductModel.getProductsById(id);
            if(!existingProduct){
                
                return next(new AppError('There is no Product match the id' , 404 ,httpStatusText.FAIL));
            }
            //2. Get the path to the image         
            const imagePath = request.file.path ;
            //3. Upload to cloudinary 
            const result = await cloudinary.cloudinaryUploadImage(imagePath , 'products');            

            productData.image = {               
                url :result.secure_url , // final HTTPS image URL
                publicId : result. public_id  // for deleting later               
            }
            //4. remove old image
            if(existingProduct.image.publicId){
                await cloudinary.cloudinaryRemoveImage(existingProduct.image.publicId);
            }
            //5. remove image from the server
            try{
                await fs.promises.unlink(imagePath);
            }
            catch(error){
                console.error('Error deleting local file:' , error);            

            }
          
           
        }
   
        
        const product = await ProductModel.updateProduct(id ,productData);
        if(! product){            
            return next(new AppError('Update product failed' , 404 ,httpStatusText.FAIL));
        }      
       
        return response.status(200).json({status: httpStatusText.SUCCESS ,data:{product}});  


}
