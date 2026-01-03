

/*export const createError =(message : string , statusCode : number) : AppError=>{
    const error = new Error(message) as AppError; 
    error.statusCode = statusCode;
    return error ;
}*/

 export class AppError extends Error {
    statusCode : number;
    statusText : string;
    errors?:any;

    constructor(message : string , statusCode : number, statusText : string , errors? : any){
       super(message);
        this.statusCode= statusCode;
        this.statusText=statusText;
        this.errors = errors;
        

    }

}

