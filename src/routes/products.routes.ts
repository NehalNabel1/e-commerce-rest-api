


import Router from 'express'

import * as ProductController from '../controllers/products.controller.js'
import * as Productguard from './guards/admin.guard.js' 
import {check} from 'express-validator'
import multer from 'multer'
import path from 'path'
import{validateObjectId } from '../middleware/validateObjectId.js'
import { asyncWrapper } from '../middleware/asyncWrapper.js'
export const productRouter =  Router();

const validateProductData = [
    check('image').custom((value , {req})=>{
        if(req.file) return true 
        else throw 'Image is required'
    }),
    check('name').trim().not().isEmpty().withMessage('Product Name is required'),
    check('price').trim().not().isEmpty().withMessage('Price is required'),
    check('description').trim().not().isEmpty().withMessage('Description is required'),
    check('category').trim().not().isEmpty().withMessage('Category is required')

];


const UpdateProductValidator = [

    check('name').optional().trim().not().isEmpty().withMessage('Product Name is required'),
    check('price').optional().trim().not().isEmpty().withMessage('Price is required'),
    check('description').optional().trim().not().isEmpty().withMessage('Description is required'),
    check('category').optional().trim().not().isEmpty().withMessage('Category is required')

];


const upload =  multer({ storage : multer.diskStorage({
        destination : (req , file , cb)=>{
            cb(null ,path.join(process.cwd(), 'images'));

        },
        filename : (req , file , cb)=>{
            cb(null , Date.now()+'-' + file.originalname);
        }

})});


productRouter.get('/' , asyncWrapper(ProductController.getAllProducts) );

productRouter.get('/category/:category' ,  asyncWrapper(ProductController.getProductByCategory) );
productRouter.post('/' ,Productguard.isAdmin ,upload.single('image') , validateProductData, asyncWrapper(ProductController.createProduct ) );
productRouter.get('/:productId' , validateObjectId('productId'),  asyncWrapper(ProductController.getProductById) );
productRouter.delete('/:productId' ,validateObjectId('productId'), Productguard.isAdmin ,asyncWrapper(ProductController.deleteProduct) );
productRouter.patch('/:productId' , validateObjectId('productId') ,Productguard.isAdmin ,UpdateProductValidator,upload.single('image') , asyncWrapper (ProductController.updateProduct) );
