export const  getCurrentDateFormatted = (): string => {
    const currentDate = new Date();
    const options: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    };
    return currentDate.toLocaleDateString("en-us", options);
}