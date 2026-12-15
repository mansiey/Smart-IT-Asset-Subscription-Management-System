class ApiError extends Error {
    constructor(statusCode, message){
        super(meassage);
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }

    static badRequest(message = 'Bad Request'){
        throw new ApiError(400, message);
    }

    static unauthorized(message = 'Unauthorized'){
        throw new ApiError(401, message);
    }

    static forbidden(message = 'Forbidden'){
        throw new ApiError(403, message);
    }

    static notfound(message = 'Not-Found'){
        throw new ApiError(404, message);
    }

    static conflict(message = 'Conflict: User already exists!'){
        throw new ApiError(409, message);
    }

    static internal(message = 'Internal issue'){
        throw new ApiError(500, message);
    }
}


export default ApiError;