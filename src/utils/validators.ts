import { FieldValue } from 'src/hooks/useForm';

export const fieldRequiredValidator = (fieldName: string) => {
    return (data: Record<string, FieldValue>) => {
        return !data[fieldName] ? `${fieldName} is required` : '';
    };
};

export const passwordCriteriaValidator = (fieldName:string, message?: string)=>{
    return (data: Record<string, FieldValue>) => {
        if (!data[fieldName]) return '';
        return !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/.test(
            data[fieldName] as string,
        )
            ? message || 'Password should be 8 to 32 characters long, should contain at least one uppercase, lowercase, number and special character '
            : '';
    }
}

export const conditionalRequiredValidator = (fieldName:string, referenceFields: string[] )=>{
    return (data: Record<string, FieldValue>)=>{
        const areFieldsDirty = referenceFields.some(field=> data[field]);
        return areFieldsDirty && !data[fieldName] ? 'field required' : '';
    }
}


export const fieldValueSimilarityValidator = (fieldName1:string, fieldName2:string, failureMessage: string, equal = false) =>{
    return (data: Record<string, FieldValue>)=>{
        if(!data[fieldName1] && !data[fieldName2]) return '';

        if(equal){
            return data[fieldName1] !== data[fieldName2] ?  failureMessage : '';
        }
        return data[fieldName1] === data[fieldName2] ?  failureMessage : '';
        
    }
}
