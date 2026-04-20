package com.armandocomidas.service;

import com.armandocomidas.dto.request.LoginRequest;
import com.armandocomidas.dto.request.RegisterRequest;
import com.armandocomidas.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
