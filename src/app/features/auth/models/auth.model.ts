export interface RegisterRequest {
    email: string;
    name: string;
    password: string;
    birthDate: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface TokensResponse {
    accessToken: string;
}

export interface AuthResponse {
    name: string;
    tokens: TokensResponse;
}