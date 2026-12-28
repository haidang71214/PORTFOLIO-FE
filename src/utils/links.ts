/** Người dùng hay chép link thiếu https:// */
export const fullUrl = (value: string) => value && !/^[a-z]+:/i.test(value) ? `https://${value}` : value;
