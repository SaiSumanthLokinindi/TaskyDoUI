import { isAfter, TODAY } from "src/utils/dates"


export const isOverdueTask = (dueDate: Date | string)=>{
    return isAfter(TODAY, dueDate);
}