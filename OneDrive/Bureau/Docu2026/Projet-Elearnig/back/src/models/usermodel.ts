export type User = {
    id: string;
    username: string;
    lastname: string;
    firstname: string;
    telephone: string;
    adresse: string;
    email: string;
    role: "ADMIN" | "PARTICIPANT";
     
    createdAt: Date;
    updatedAt: Date;
    };

export type CreateUserInput = {
    //id: string;
    username: string;
    lastname: string;
    firstname: string;
    telephone: string;
    adresse: string;
    email: string;
    password: string;
    role?: "ADMIN" | "PARTICIPANT";
    };

export type UpdateUserInput = {
    //id: string;
    username?: string;
    lastname?: string;
    firstname?: string;
    telephone?: string;
    adresse?: string;
    email?: string;
    password?: string;
    role?: "ADMIN" | "PARTICIPANT";
    //isActive?: boolean;
    };
export type LoginInput = {
    email: string;
    password: string;
    };