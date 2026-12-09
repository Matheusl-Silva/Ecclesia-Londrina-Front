export interface Church {
    id: number;
    name: string;
    cnpj: string;
    email: string;
    phone: string;
    logoUrl: string | null;
    complement: string | null;
    number: number;
    neighborhood: string;
    street: string;
    postalCode: string;
    city: string;
}

export type ChurchList = Church[];

/** O mínimo para abrir o detalhe (a agenda traz só isto). */
export type ChurchSummary = Pick<Church, "id" | "name"> & Partial<Church>;

export interface CreateChurchPayload {
    name: string;
    cnpj: string;
    email: string;
    phone: string;
    logoUrl?: string;
    street: string;
    number: number;
    complement?: string;
    neighborhood: string;
    postalCode: string;
    city: string;
}

export type UpdateChurchPayload = Partial<CreateChurchPayload>;
